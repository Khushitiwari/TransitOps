import { VEHICLE_STATUS,
  DRIVER_STATUS,
  TRIP_STATUS, } from '../../utils/constants.js';
import { isLicenseExpired } from '../drivers/drivers.service.js';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination.js';
import { parseOrderBy } from '../../utils/sorting.js';
import { notifyFleetManagers } from '../../utils/notifications.js';
import { logAudit } from '../../utils/audit.js';
import { geocodeTripLocations, ensureTripCoordinates } from '../../utils/geocode.js';
import { notifyMaintenanceDueIfNeeded } from '../../utils/maintenanceSchedule.js';
import prisma from '../../config/db.js';
import ApiError from '../../utils/ApiError.js';

const TRIP_SORT_FIELDS = ['createdAt', 'status', 'source', 'destination', 'plannedDistance', 'revenue', 'dispatchedAt', 'completedAt'];

const buildTripFilters = (filters) => {
  const where = {};
  if (filters.status) where.status = filters.status;
  if (filters.vehicleId) where.vehicleId = filters.vehicleId;
  if (filters.driverId) where.driverId = filters.driverId;
  if (filters.startDate || filters.endDate) {
    where.createdAt = {};
    if (filters.startDate) where.createdAt.gte = filters.startDate;
    if (filters.endDate) where.createdAt.lte = filters.endDate;
  }
  if (filters.search) {
    where.OR = [
      { source: { contains: filters.search, mode: 'insensitive' } },
      { destination: { contains: filters.search, mode: 'insensitive' } },
    ];
  }
  return where;
};

const validateVehicleForTrip = (vehicle) => {
  if (!vehicle) throw new ApiError(404, 'Vehicle not found');
  if (vehicle.status !== VEHICLE_STATUS.AVAILABLE) {
    throw new ApiError(422, 'Vehicle not available');
  }
};

const validateDriverForTrip = (driver) => {
  if (!driver) throw new ApiError(404, 'Driver not found');
  if (driver.status !== DRIVER_STATUS.AVAILABLE) {
    throw new ApiError(422, 'Driver not available');
  }
  if (isLicenseExpired(driver.licenseExpiryDate)) {
    throw new ApiError(422, 'Driver license expired');
  }
};

const validateCargoWeight = (cargoWeight, maxLoadCapacity) => {
  if (cargoWeight > maxLoadCapacity) {
    throw new ApiError(
      422,
      `Cargo weight (${cargoWeight} kg) exceeds vehicle capacity (${maxLoadCapacity} kg)`
    );
  }
};

/** Only include geocode columns when values exist — avoids Prisma errors on stale clients / null spreads. */
const pickGeocodeFields = (coords = {}) => {
  const fields = {};
  if (coords.sourceLat != null) fields.sourceLat = coords.sourceLat;
  if (coords.sourceLng != null) fields.sourceLng = coords.sourceLng;
  if (coords.destinationLat != null) fields.destinationLat = coords.destinationLat;
  if (coords.destinationLng != null) fields.destinationLng = coords.destinationLng;
  return fields;
};

const buildTripWriteData = (data, coords, createdById) => ({
  source: data.source,
  destination: data.destination,
  vehicleId: data.vehicleId,
  driverId: data.driverId,
  cargoWeight: data.cargoWeight,
  plannedDistance: data.plannedDistance,
  ...(data.revenue != null ? { revenue: data.revenue } : {}),
  ...pickGeocodeFields(coords),
  status: TRIP_STATUS.DRAFT,
  createdById,
});

const createTrip = async (data, createdById) => {
  const vehicle = await prisma.vehicle.findUnique({ where: { id: data.vehicleId } });
  const driver = await prisma.driver.findUnique({ where: { id: data.driverId } });

  validateVehicleForTrip(vehicle);
  validateDriverForTrip(driver);
  validateCargoWeight(data.cargoWeight, vehicle.maxLoadCapacity);

  // Geocode server-side after validation; failures leave coords null (trip still created).
  const coords = await geocodeTripLocations(data.source, data.destination);

  const trip = await prisma.trip.create({
    data: buildTripWriteData(data, coords, createdById),
    include: {
      vehicle: { select: { id: true, name: true, registrationNumber: true } },
      driver: { select: { id: true, name: true, licenseNumber: true } },
    },
  });

  await logAudit(null, {
    userId: createdById,
    action: 'CREATE',
    entityType: 'Trip',
    entityId: trip.id,
    details: { source: trip.source, destination: trip.destination },
  });

  return trip;
};

const updateTrip = async (tripId, data, userId) => {
  const trip = await prisma.trip.findUnique({ where: { id: tripId } });
  if (!trip) throw new ApiError(404, 'Trip not found');
  if (trip.status !== TRIP_STATUS.DRAFT) {
    throw new ApiError(422, 'Only DRAFT trips can be edited');
  }

  const vehicleId = data.vehicleId ?? trip.vehicleId;
  const driverId = data.driverId ?? trip.driverId;
  const cargoWeight = data.cargoWeight ?? trip.cargoWeight;
  const source = data.source ?? trip.source;
  const destination = data.destination ?? trip.destination;

  const vehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
  const driver = await prisma.driver.findUnique({ where: { id: driverId } });

  validateVehicleForTrip(vehicle);
  validateDriverForTrip(driver);
  validateCargoWeight(cargoWeight, vehicle.maxLoadCapacity);

  let coords = {};
  if (data.source || data.destination) {
    coords = await geocodeTripLocations(source, destination);
  }

  const updated = await prisma.trip.update({
    where: { id: tripId },
    data: {
      ...(data.source != null ? { source: data.source } : {}),
      ...(data.destination != null ? { destination: data.destination } : {}),
      ...(data.vehicleId != null ? { vehicleId: data.vehicleId } : {}),
      ...(data.driverId != null ? { driverId: data.driverId } : {}),
      ...(data.cargoWeight != null ? { cargoWeight: data.cargoWeight } : {}),
      ...(data.plannedDistance != null ? { plannedDistance: data.plannedDistance } : {}),
      ...(data.revenue != null ? { revenue: data.revenue } : {}),
      ...pickGeocodeFields(coords),
    },
    include: {
      vehicle: { select: { id: true, name: true, registrationNumber: true } },
      driver: { select: { id: true, name: true, licenseNumber: true } },
    },
  });

  await logAudit(null, {
    userId,
    action: 'UPDATE',
    entityType: 'Trip',
    entityId: tripId,
    details: { source: updated.source, destination: updated.destination },
  });

  return updated;
};

const dispatchTrip = async (tripId, userId) => {
  return prisma.$transaction(async (tx) => {
    const trip = await tx.trip.findUnique({ where: { id: tripId } });
    if (!trip) throw new ApiError(404, 'Trip not found');
    if (trip.status !== TRIP_STATUS.DRAFT) {
      throw new ApiError(422, 'Only DRAFT trips can be dispatched');
    }

    // Re-check availability inside transaction to avoid race conditions
    const vehicle = await tx.vehicle.findUnique({ where: { id: trip.vehicleId } });
    const driver = await tx.driver.findUnique({ where: { id: trip.driverId } });

    validateVehicleForTrip(vehicle);
    validateDriverForTrip(driver);

    await tx.vehicle.update({
      where: { id: trip.vehicleId },
      data: { status: VEHICLE_STATUS.ON_TRIP },
    });

    await tx.driver.update({
      where: { id: trip.driverId },
      data: { status: DRIVER_STATUS.ON_TRIP },
    });

    const updated = await tx.trip.update({
      where: { id: tripId },
      data: { status: TRIP_STATUS.DISPATCHED, dispatchedAt: new Date() },
      include: {
        vehicle: { select: { id: true, name: true, registrationNumber: true, status: true } },
        driver: { select: { id: true, name: true, status: true } },
      },
    });

    await notifyFleetManagers(tx, {
      type: 'TRIP_STATUS',
      title: 'Trip Dispatched',
      message: `Trip from ${trip.source} to ${trip.destination} has been dispatched`,
      relatedEntityId: tripId,
    });

    await logAudit(tx, {
      userId,
      action: 'DISPATCH',
      entityType: 'Trip',
      entityId: tripId,
      details: { source: trip.source, destination: trip.destination },
    });

    return updated;
  });
};

const completeTrip = async (tripId, { finalOdometer, fuelConsumed }, userId) => {
  return prisma.$transaction(async (tx) => {
    const trip = await tx.trip.findUnique({
      where: { id: tripId },
      include: { vehicle: true },
    });
    if (!trip) throw new ApiError(404, 'Trip not found');
    if (trip.status !== TRIP_STATUS.DISPATCHED) {
      throw new ApiError(422, 'Only DISPATCHED trips can be completed');
    }

    const previousOdometer = trip.vehicle.odometer;
    if (finalOdometer < previousOdometer) {
      throw new ApiError(422, 'Final odometer cannot be less than current odometer');
    }

    const actualDistance = finalOdometer - previousOdometer;

    await tx.vehicle.update({
      where: { id: trip.vehicleId },
      data: { odometer: finalOdometer, status: VEHICLE_STATUS.AVAILABLE },
    });

    const updatedVehicle = await tx.vehicle.findUnique({ where: { id: trip.vehicleId } });

    await tx.driver.update({
      where: { id: trip.driverId },
      data: { status: DRIVER_STATUS.AVAILABLE },
    });

    const updatedTrip = await tx.trip.update({
      where: { id: tripId },
      data: {
        status: TRIP_STATUS.COMPLETED,
        completedAt: new Date(),
        actualDistance,
        fuelConsumed,
      },
      include: {
        vehicle: { select: { id: true, name: true, odometer: true, status: true } },
        driver: { select: { id: true, name: true, status: true } },
      },
    });

    if (fuelConsumed > 0) {
      await tx.fuelLog.create({
        data: {
          vehicleId: trip.vehicleId,
          tripId: trip.id,
          liters: fuelConsumed,
          cost: 0,
          date: new Date(),
        },
      });
    }

    await notifyFleetManagers(tx, {
      type: 'TRIP_STATUS',
      title: 'Trip Completed',
      message: `Trip from ${trip.source} to ${trip.destination} has been completed`,
      relatedEntityId: tripId,
    });

    if (updatedVehicle) {
      await notifyMaintenanceDueIfNeeded(tx, updatedVehicle);
    }

    await logAudit(tx, {
      userId,
      action: 'COMPLETE',
      entityType: 'Trip',
      entityId: tripId,
      details: { finalOdometer, actualDistance },
    });

    return updatedTrip;
  });
};

const cancelTrip = async (tripId, userId) => {
  return prisma.$transaction(async (tx) => {
    const trip = await tx.trip.findUnique({ where: { id: tripId } });
    if (!trip) throw new ApiError(404, 'Trip not found');

    if (trip.status !== TRIP_STATUS.DRAFT && trip.status !== TRIP_STATUS.DISPATCHED) {
      throw new ApiError(422, 'Only DRAFT or DISPATCHED trips can be cancelled');
    }

    if (trip.status === TRIP_STATUS.DISPATCHED) {
      await tx.vehicle.update({
        where: { id: trip.vehicleId },
        data: { status: VEHICLE_STATUS.AVAILABLE },
      });
      await tx.driver.update({
        where: { id: trip.driverId },
        data: { status: DRIVER_STATUS.AVAILABLE },
      });
    }

    const updated = await tx.trip.update({
      where: { id: tripId },
      data: { status: TRIP_STATUS.CANCELLED, cancelledAt: new Date() },
      include: {
        vehicle: { select: { id: true, name: true, status: true } },
        driver: { select: { id: true, name: true, status: true } },
      },
    });

    await notifyFleetManagers(tx, {
      type: 'TRIP_STATUS',
      title: 'Trip Cancelled',
      message: `Trip from ${trip.source} to ${trip.destination} has been cancelled`,
      relatedEntityId: tripId,
    });

    await logAudit(tx, {
      userId,
      action: 'CANCEL',
      entityType: 'Trip',
      entityId: tripId,
      details: { previousStatus: trip.status },
    });

    return updated;
  });
};

const getTrips = async (filters, pagination) => {
  const where = buildTripFilters(filters);
  const { page, limit, skip } = pagination;

  const [trips, total] = await Promise.all([
    prisma.trip.findMany({
      where,
      skip,
      take: limit,
      orderBy: parseOrderBy(filters, TRIP_SORT_FIELDS),
      include: {
        vehicle: { select: { id: true, name: true, registrationNumber: true } },
        driver: { select: { id: true, name: true } },
        createdBy: { select: { id: true, name: true } },
      },
    }),
    prisma.trip.count({ where }),
  ]);

  return { trips, meta: buildPaginationMeta(total, page, limit) };
};

const getTripById = async (id) => {
  const trip = await prisma.trip.findUnique({
    where: { id },
    include: {
      vehicle: true,
      driver: true,
      createdBy: { select: { id: true, name: true, email: true } },
    },
  });
  if (!trip) throw new ApiError(404, 'Trip not found');
  return ensureTripCoordinates(trip);
};

const estimateTripCost = async (vehicleId, plannedDistance) => {
  const vehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
  if (!vehicle) throw new ApiError(404, 'Vehicle not found');

  const distance = Number(plannedDistance);
  if (!distance || distance <= 0) {
    throw new ApiError(400, 'plannedDistance must be a positive number');
  }

  const buildAverages = (logs) => {
    const efficiencySamples = logs
      .filter((l) => l.trip?.actualDistance > 0 && l.liters > 0)
      .map((l) => l.trip.actualDistance / l.liters);
    const costPerLiterSamples = logs
      .filter((l) => l.liters > 0 && l.cost > 0)
      .map((l) => l.cost / l.liters);

    if (efficiencySamples.length === 0 || costPerLiterSamples.length === 0) return null;

    return {
      avgFuelEfficiency:
        efficiencySamples.reduce((sum, v) => sum + v, 0) / efficiencySamples.length,
      avgFuelCostPerLiter:
        costPerLiterSamples.reduce((sum, v) => sum + v, 0) / costPerLiterSamples.length,
    };
  };

  const vehicleLogs = await prisma.fuelLog.findMany({
    where: { vehicleId },
    include: { trip: { select: { actualDistance: true } } },
  });

  let averages = buildAverages(vehicleLogs);

  if (!averages) {
    const fleetLogs = await prisma.fuelLog.findMany({
      include: { trip: { select: { actualDistance: true } } },
    });
    averages = buildAverages(fleetLogs);
  }

  if (!averages) {
    return {
      estimatedCost: 0,
      avgFuelEfficiency: null,
      avgFuelCostPerLiter: null,
      source: 'none',
    };
  }

  const estimatedCost =
    (distance / averages.avgFuelEfficiency) * averages.avgFuelCostPerLiter;

  return {
    estimatedCost: Math.round(estimatedCost * 100) / 100,
    avgFuelEfficiency: Math.round(averages.avgFuelEfficiency * 100) / 100,
    avgFuelCostPerLiter: Math.round(averages.avgFuelCostPerLiter * 100) / 100,
    source: vehicleLogs.length > 0 ? 'vehicle' : 'fleet',
  };
};

export { createTrip, updateTrip, dispatchTrip, completeTrip, cancelTrip, getTrips, getTripById, estimateTripCost };
