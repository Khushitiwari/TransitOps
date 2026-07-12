import { VEHICLE_STATUS,
  DRIVER_STATUS,
  TRIP_STATUS, } from '../../utils/constants.js';
import { buildVehicleFilters } from '../vehicles/vehicles.service.js';
import { getLastNDays, formatDayKey, LICENSE_ALERT_DAYS } from '../../utils/dateRange.js';
import prisma from '../../config/db.js';

const getDashboardKpis = async (filters = {}) => {
  const vehicleWhere = buildVehicleFilters(filters);
  const nonRetiredWhere = { ...vehicleWhere, status: { not: VEHICLE_STATUS.RETIRED } };

  const [
    activeVehicles,
    availableVehicles,
    vehiclesInMaintenance,
    vehiclesOnTrip,
    retiredVehicles,
    activeTrips,
    pendingTrips,
    driversOnDuty,
    totalNonRetired,
  ] = await Promise.all([
    prisma.vehicle.count({ where: nonRetiredWhere }),
    prisma.vehicle.count({
      where: { ...vehicleWhere, status: VEHICLE_STATUS.AVAILABLE },
    }),
    prisma.vehicle.count({
      where: { ...vehicleWhere, status: VEHICLE_STATUS.IN_SHOP },
    }),
    prisma.vehicle.count({
      where: { ...vehicleWhere, status: VEHICLE_STATUS.ON_TRIP },
    }),
    prisma.vehicle.count({
      where: { ...vehicleWhere, status: VEHICLE_STATUS.RETIRED },
    }),
    prisma.trip.count({ where: { status: TRIP_STATUS.DISPATCHED } }),
    prisma.trip.count({ where: { status: TRIP_STATUS.DRAFT } }),
    prisma.driver.count({ where: { status: DRIVER_STATUS.ON_TRIP } }),
    prisma.vehicle.count({ where: nonRetiredWhere }),
  ]);

  const fleetUtilization =
    totalNonRetired > 0
      ? Math.round((vehiclesOnTrip / totalNonRetired) * 10000) / 100
      : 0;

  return {
    activeVehicles,
    availableVehicles,
    vehiclesInMaintenance,
    vehiclesOnTrip,
    retiredVehicles,
    activeTrips,
    pendingTrips,
    driversOnDuty,
    fleetUtilization,
    fleetStatus: {
      available: availableVehicles,
      onTrip: vehiclesOnTrip,
      inShop: vehiclesInMaintenance,
      retired: retiredVehicles,
      total: activeVehicles + retiredVehicles,
    },
  };
};

const getDriverLeaderboard = async () => {
  const [drivers, completedCounts] = await Promise.all([
    prisma.driver.findMany({
      select: { id: true, name: true, safetyScore: true },
    }),
    prisma.trip.groupBy({
      by: ['driverId'],
      where: { status: TRIP_STATUS.COMPLETED },
      _count: { id: true },
    }),
  ]);

  const completedByDriver = Object.fromEntries(
    completedCounts.map((row) => [row.driverId, row._count.id])
  );

  // Score = safetyScore + (completedTrips × 2) — rewards both safety and experience
  return drivers
    .map((driver) => {
      const completedTrips = completedByDriver[driver.id] || 0;
      return {
        id: driver.id,
        name: driver.name,
        safetyScore: driver.safetyScore,
        completedTrips,
        score: driver.safetyScore + completedTrips * 2,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
};

const getDashboardAnalytics = async (filters = {}) => {
  const vehicleWhere = buildVehicleFilters(filters);
  const days7 = getLastNDays(7);
  const days30 = getLastNDays(30);
  const dayKeys7 = days7.map(formatDayKey);
  const dayKeys30 = days30.map(formatDayKey);

  const rangeStart = days7[0];
  const rangeEnd = new Date();
  rangeEnd.setHours(23, 59, 59, 999);

  const [
    totalNonRetired,
    tripsInRange,
    maintenanceInRange,
    drivers,
  ] = await Promise.all([
    prisma.vehicle.count({ where: { ...vehicleWhere, status: { not: VEHICLE_STATUS.RETIRED } } }),
    prisma.trip.findMany({
      where: {
        OR: [
          { createdAt: { gte: rangeStart, lte: rangeEnd } },
          { dispatchedAt: { gte: rangeStart, lte: rangeEnd } },
          { completedAt: { gte: rangeStart, lte: rangeEnd } },
        ],
      },
      select: { createdAt: true, dispatchedAt: true, completedAt: true, status: true },
    }),
    prisma.maintenanceLog.findMany({
      where: { startDate: { gte: rangeStart, lte: rangeEnd } },
      select: { startDate: true, status: true },
    }),
    prisma.driver.findMany({
      select: { licenseExpiryDate: true, status: true },
    }),
  ]);

  const sparklineMaps = {
    activeTrips: Object.fromEntries(dayKeys7.map((k) => [k, 0])),
    pendingTrips: Object.fromEntries(dayKeys7.map((k) => [k, 0])),
    driversOnDuty: Object.fromEntries(dayKeys7.map((k) => [k, 0])),
    vehiclesInMaintenance: Object.fromEntries(dayKeys7.map((k) => [k, 0])),
    availableVehicles: Object.fromEntries(dayKeys7.map((k) => [k, 0])),
    activeVehicles: Object.fromEntries(dayKeys7.map((k) => [k, 0])),
    fleetUtilization: Object.fromEntries(dayKeys7.map((k) => [k, 0])),
  };

  tripsInRange.forEach((trip) => {
    const createdKey = formatDayKey(trip.createdAt);
    if (sparklineMaps.pendingTrips[createdKey] !== undefined && trip.status === TRIP_STATUS.DRAFT) {
      sparklineMaps.pendingTrips[createdKey] += 1;
    }
    if (trip.dispatchedAt) {
      const dispatchKey = formatDayKey(trip.dispatchedAt);
      if (sparklineMaps.activeTrips[dispatchKey] !== undefined) {
        sparklineMaps.activeTrips[dispatchKey] += 1;
        sparklineMaps.driversOnDuty[dispatchKey] += 1;
      }
    }
  });

  maintenanceInRange.forEach((log) => {
    const key = formatDayKey(log.startDate);
    if (sparklineMaps.vehiclesInMaintenance[key] !== undefined) {
      sparklineMaps.vehiclesInMaintenance[key] += 1;
    }
  });

  dayKeys7.forEach((key) => {
    const dispatched = sparklineMaps.activeTrips[key] || 0;
    const inShop = sparklineMaps.vehiclesInMaintenance[key] || 0;
    sparklineMaps.availableVehicles[key] = Math.max(0, totalNonRetired - dispatched - inShop);
    sparklineMaps.activeVehicles[key] = totalNonRetired;
    sparklineMaps.fleetUtilization[key] = totalNonRetired > 0
      ? Math.round((dispatched / totalNonRetired) * 100)
      : 0;
  });

  const sparklines = Object.fromEntries(
    Object.entries(sparklineMaps).map(([key, map]) => [key, dayKeys7.map((k) => map[k])])
  );

  const tripsTrendMap = {
    created: Object.fromEntries(dayKeys30.map((k) => [k, 0])),
    completed: Object.fromEntries(dayKeys30.map((k) => [k, 0])),
  };

  tripsInRange.forEach((trip) => {
    const createdKey = formatDayKey(trip.createdAt);
    if (tripsTrendMap.created[createdKey] !== undefined) {
      tripsTrendMap.created[createdKey] += 1;
    }
    if (trip.completedAt) {
      const completedKey = formatDayKey(trip.completedAt);
      if (tripsTrendMap.completed[completedKey] !== undefined) {
        tripsTrendMap.completed[completedKey] += 1;
      }
    }
  });

  const tripsTrend = dayKeys30.map((key) => ({
    date: key,
    created: tripsTrendMap.created[key] || 0,
    completed: tripsTrendMap.completed[key] || 0,
  }));

  const now = new Date();
  const threshold = new Date();
  threshold.setDate(threshold.getDate() + LICENSE_ALERT_DAYS);

  const compliance = { valid: 0, expiring: 0, expired: 0, suspended: 0 };
  drivers.forEach((driver) => {
    if (driver.status === DRIVER_STATUS.SUSPENDED) {
      compliance.suspended += 1;
      return;
    }
    const expiry = new Date(driver.licenseExpiryDate);
    if (expiry <= now) compliance.expired += 1;
    else if (expiry <= threshold) compliance.expiring += 1;
    else compliance.valid += 1;
  });

  return { sparklines, tripsTrend, compliance };
};

export { getDashboardKpis, getDriverLeaderboard, getDashboardAnalytics };
