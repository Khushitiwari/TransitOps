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

const getComplianceStats = async () => {
  const now = new Date();
  const threshold = new Date();
  threshold.setDate(threshold.getDate() + 30);

  const [valid, expiringSoon, expired, suspended] = await Promise.all([
    prisma.driver.count({
      where: {
        licenseExpiryDate: { gt: threshold },
        status: { not: DRIVER_STATUS.SUSPENDED },
      },
    }),
    prisma.driver.count({
      where: {
        licenseExpiryDate: { gt: now, lte: threshold },
      },
    }),
    prisma.driver.count({
      where: { licenseExpiryDate: { lte: now } },
    }),
    prisma.driver.count({
      where: { status: DRIVER_STATUS.SUSPENDED },
    }),
  ]);

  return { valid, expiringSoon, expired, suspended };
};

export { getDashboardKpis, getDriverLeaderboard, getComplianceStats };
