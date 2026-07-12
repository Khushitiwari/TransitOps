import { VEHICLE_STATUS, TRIP_STATUS } from '../../utils/constants.js';
import prisma from '../../config/db.js';

const getFuelEfficiencyReport = async () => {
  const vehicles = await prisma.vehicle.findMany({
    where: { status: { not: VEHICLE_STATUS.RETIRED } },
    select: {
      id: true,
      name: true,
      registrationNumber: true,
      trips: {
        where: { status: TRIP_STATUS.COMPLETED },
        select: { actualDistance: true, fuelConsumed: true },
      },
      fuelLogs: { select: { liters: true } },
    },
  });

  return vehicles.map((vehicle) => {
    const tripDistance = vehicle.trips.reduce(
      (sum, t) => sum + (t.actualDistance || 0),
      0
    );
    const tripFuel = vehicle.trips.reduce(
      (sum, t) => sum + (t.fuelConsumed || 0),
      0
    );
    const logFuel = vehicle.fuelLogs.reduce((sum, f) => sum + f.liters, 0);
    const totalFuelLiters = tripFuel + logFuel;
    const fuelEfficiency =
      totalFuelLiters > 0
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
  });
};

const getUtilizationReport = async () => {
  const vehicles = await prisma.vehicle.findMany({
    where: { status: { not: VEHICLE_STATUS.RETIRED } },
    select: { id: true, name: true, registrationNumber: true, status: true },
  });

  const total = vehicles.length;
  const onTrip = vehicles.filter((v) => v.status === VEHICLE_STATUS.ON_TRIP).length;
  const available = vehicles.filter((v) => v.status === VEHICLE_STATUS.AVAILABLE).length;
  const inShop = vehicles.filter((v) => v.status === VEHICLE_STATUS.IN_SHOP).length;

  const utilizationPercent = total > 0 ? Math.round((onTrip / total) * 10000) / 100 : 0;

  return {
    summary: { total, onTrip, available, inShop, utilizationPercent },
    vehicles: vehicles.map((v) => ({
      vehicleId: v.id,
      vehicleName: v.name,
      registrationNumber: v.registrationNumber,
      status: v.status,
      isOnTrip: v.status === VEHICLE_STATUS.ON_TRIP,
    })),
  };
};

const getOperationalCostReport = async () => {
  const vehicles = await prisma.vehicle.findMany({
    where: { status: { not: VEHICLE_STATUS.RETIRED } },
    select: {
      id: true,
      name: true,
      registrationNumber: true,
      fuelLogs: { select: { cost: true } },
      maintenanceLogs: { select: { cost: true } },
      expenses: { select: { amount: true } },
    },
  });

  return vehicles.map((vehicle) => {
    const totalFuelCost = vehicle.fuelLogs.reduce((sum, f) => sum + f.cost, 0);
    const totalMaintenanceCost = vehicle.maintenanceLogs.reduce(
      (sum, m) => sum + m.cost,
      0
    );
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
  });
};

// ROI uses Trip.revenue field; defaultRevenue query param applies when trip revenue is 0
const getRoiReport = async (defaultRevenue = 0) => {
  const vehicles = await prisma.vehicle.findMany({
    where: { status: { not: VEHICLE_STATUS.RETIRED } },
    select: {
      id: true,
      name: true,
      registrationNumber: true,
      acquisitionCost: true,
      fuelLogs: { select: { cost: true } },
      maintenanceLogs: { select: { cost: true } },
      trips: {
        where: { status: TRIP_STATUS.COMPLETED },
        select: { revenue: true },
      },
    },
  });

  return vehicles.map((vehicle) => {
    const totalFuelCost = vehicle.fuelLogs.reduce((sum, f) => sum + f.cost, 0);
    const totalMaintenanceCost = vehicle.maintenanceLogs.reduce(
      (sum, m) => sum + m.cost,
      0
    );
    const totalRevenue = vehicle.trips.reduce(
      (sum, t) => sum + (t.revenue > 0 ? t.revenue : defaultRevenue),
      0
    );
    const totalCost = totalFuelCost + totalMaintenanceCost;
    const roi =
      vehicle.acquisitionCost > 0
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
  });
};

export { getFuelEfficiencyReport, getUtilizationReport, getOperationalCostReport, getRoiReport };
