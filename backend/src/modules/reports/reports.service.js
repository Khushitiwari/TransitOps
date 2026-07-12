import { VEHICLE_STATUS, TRIP_STATUS } from '../../utils/constants.js';
import { parseDateRange, daysInRange, formatDayKey, endOfDay } from '../../utils/dateRange.js';
import prisma from '../../config/db.js';

const inRange = (date, startDate, endDate) => {
  if (!date) return false;
  const d = new Date(date);
  return d >= startDate && d <= endDate;
};

const getFuelEfficiencyReport = async (query = {}) => {
  const { startDate, endDate } = parseDateRange(query, 30);

  const vehicles = await prisma.vehicle.findMany({
    where: { status: { not: VEHICLE_STATUS.RETIRED } },
    select: {
      id: true,
      name: true,
      registrationNumber: true,
      trips: {
        where: {
          status: TRIP_STATUS.COMPLETED,
          completedAt: { gte: startDate, lte: endDate },
        },
        select: { actualDistance: true, fuelConsumed: true },
      },
      fuelLogs: {
        where: { date: { gte: startDate, lte: endDate } },
        select: { liters: true },
      },
    },
  });

  return vehicles
    .map((vehicle) => {
      const tripDistance = vehicle.trips.reduce((sum, t) => sum + (t.actualDistance || 0), 0);
      const tripFuel = vehicle.trips.reduce((sum, t) => sum + (t.fuelConsumed || 0), 0);
      const logFuel = vehicle.fuelLogs.reduce((sum, f) => sum + f.liters, 0);
      const totalFuelLiters = tripFuel + logFuel;
      const fuelEfficiency = totalFuelLiters > 0
        ? Math.round((tripDistance / totalFuelLiters) * 100) / 100
        : null;

      return {
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        registrationNumber: vehicle.registrationNumber,
        totalDistance: tripDistance,
        totalFuelLiters,
        fuelEfficiencyKmPerLiter: fuelEfficiency,
      };
    })
    .filter((v) => v.totalFuelLiters > 0 || v.totalDistance > 0)
    .sort((a, b) => (b.fuelEfficiencyKmPerLiter || 0) - (a.fuelEfficiencyKmPerLiter || 0));
};

const getUtilizationReport = async (query = {}) => {
  const { startDate, endDate } = parseDateRange(query, 30);

  const vehicles = await prisma.vehicle.findMany({
    where: { status: { not: VEHICLE_STATUS.RETIRED } },
    select: { id: true, name: true, registrationNumber: true, status: true },
  });

  const total = vehicles.length;
  const onTrip = vehicles.filter((v) => v.status === VEHICLE_STATUS.ON_TRIP).length;
  const available = vehicles.filter((v) => v.status === VEHICLE_STATUS.AVAILABLE).length;
  const inShop = vehicles.filter((v) => v.status === VEHICLE_STATUS.IN_SHOP).length;
  const utilizationPercent = total > 0 ? Math.round((onTrip / total) * 10000) / 100 : 0;

  const trips = await prisma.trip.findMany({
    where: {
      OR: [
        { dispatchedAt: { gte: startDate, lte: endDate } },
        { completedAt: { gte: startDate, lte: endDate } },
      ],
    },
    select: { vehicleId: true, dispatchedAt: true, completedAt: true },
  });

  const trend = daysInRange(startDate, endDate).map((day) => {
    const dayStart = new Date(day);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = endOfDay(day);
    const activeVehicleIds = new Set(
      trips
        .filter((trip) => {
          if (!trip.dispatchedAt) return false;
          const dispatched = new Date(trip.dispatchedAt);
          if (dispatched > dayEnd) return false;
          if (!trip.completedAt) return true;
          return new Date(trip.completedAt) >= dayStart;
        })
        .map((trip) => trip.vehicleId)
    );
    const percent = total > 0 ? Math.round((activeVehicleIds.size / total) * 10000) / 100 : 0;
    return { date: formatDayKey(day), utilizationPercent: percent, onTrip: activeVehicleIds.size, total };
  });

  return {
    summary: { total, onTrip, available, inShop, utilizationPercent },
    vehicles: vehicles.map((v) => ({
      vehicleId: v.id,
      vehicleName: v.name,
      registrationNumber: v.registrationNumber,
      status: v.status,
      isOnTrip: v.status === VEHICLE_STATUS.ON_TRIP,
    })),
    trend,
    dateRange: { startDate, endDate },
  };
};

const getOperationalCostReport = async (query = {}) => {
  const { startDate, endDate } = parseDateRange(query, 30);

  const vehicles = await prisma.vehicle.findMany({
    where: { status: { not: VEHICLE_STATUS.RETIRED } },
    select: {
      id: true,
      name: true,
      registrationNumber: true,
      fuelLogs: {
        where: { date: { gte: startDate, lte: endDate } },
        select: { cost: true },
      },
      maintenanceLogs: {
        where: { startDate: { gte: startDate, lte: endDate } },
        select: { cost: true },
      },
      expenses: {
        where: { date: { gte: startDate, lte: endDate } },
        select: { amount: true },
      },
    },
  });

  return vehicles
    .map((vehicle) => {
      const totalFuelCost = vehicle.fuelLogs.reduce((sum, f) => sum + f.cost, 0);
      const totalMaintenanceCost = vehicle.maintenanceLogs.reduce((sum, m) => sum + m.cost, 0);
      const totalExpenses = vehicle.expenses.reduce((sum, e) => sum + e.amount, 0);
      const totalOperationalCost = totalFuelCost + totalMaintenanceCost + totalExpenses;

      return {
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        registrationNumber: vehicle.registrationNumber,
        totalFuelCost,
        totalMaintenanceCost,
        totalExpenses,
        totalOperationalCost,
      };
    })
    .filter((v) => v.totalOperationalCost > 0)
    .sort((a, b) => b.totalOperationalCost - a.totalOperationalCost);
};

const getRoiReport = async (query = {}) => {
  const { startDate, endDate } = parseDateRange(query, 30);
  const defaultRevenue = query.defaultRevenue ? parseFloat(query.defaultRevenue) : 0;

  const vehicles = await prisma.vehicle.findMany({
    where: { status: { not: VEHICLE_STATUS.RETIRED } },
    select: {
      id: true,
      name: true,
      registrationNumber: true,
      acquisitionCost: true,
      fuelLogs: {
        where: { date: { gte: startDate, lte: endDate } },
        select: { cost: true },
      },
      maintenanceLogs: {
        where: { startDate: { gte: startDate, lte: endDate } },
        select: { cost: true },
      },
      trips: {
        where: {
          status: TRIP_STATUS.COMPLETED,
          completedAt: { gte: startDate, lte: endDate },
        },
        select: { revenue: true },
      },
    },
  });

  return vehicles
    .map((vehicle) => {
      const totalFuelCost = vehicle.fuelLogs.reduce((sum, f) => sum + f.cost, 0);
      const totalMaintenanceCost = vehicle.maintenanceLogs.reduce((sum, m) => sum + m.cost, 0);
      const totalRevenue = vehicle.trips.reduce(
        (sum, t) => sum + (t.revenue > 0 ? t.revenue : defaultRevenue),
        0
      );
      const totalCost = totalFuelCost + totalMaintenanceCost;
      const roi = vehicle.acquisitionCost > 0
        ? Math.round(((totalRevenue - totalCost) / vehicle.acquisitionCost) * 10000) / 100
        : null;

      return {
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        registrationNumber: vehicle.registrationNumber,
        acquisitionCost: vehicle.acquisitionCost,
        totalRevenue,
        totalFuelCost,
        totalMaintenanceCost,
        roiPercent: roi,
      };
    })
    .sort((a, b) => (b.roiPercent || 0) - (a.roiPercent || 0));
};

export { getFuelEfficiencyReport, getUtilizationReport, getOperationalCostReport, getRoiReport };
