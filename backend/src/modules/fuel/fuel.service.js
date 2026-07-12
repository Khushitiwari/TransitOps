import { parsePagination, buildPaginationMeta } from '../../utils/pagination.js';
import prisma from '../../config/db.js';
import ApiError from '../../utils/ApiError.js';

const createFuelLog = async (data) => {
  const vehicle = await prisma.vehicle.findUnique({ where: { id: data.vehicleId } });
  if (!vehicle) throw new ApiError(404, 'Vehicle not found');

  if (data.tripId) {
    const trip = await prisma.trip.findUnique({ where: { id: data.tripId } });
    if (!trip) throw new ApiError(404, 'Trip not found');
  }

  return prisma.fuelLog.create({ data });
};

const getFuelLogs = async (filters, pagination) => {
  const where = {};
  if (filters.vehicleId) where.vehicleId = filters.vehicleId;
  if (filters.tripId) where.tripId = filters.tripId;

  const { page, limit, skip } = pagination;

  const [logs, total] = await Promise.all([
    prisma.fuelLog.findMany({
      where,
      skip,
      take: limit,
      orderBy: { date: 'desc' },
      include: {
        vehicle: { select: { id: true, name: true, registrationNumber: true } },
        trip: { select: { id: true, source: true, destination: true } },
      },
    }),
    prisma.fuelLog.count({ where }),
  ]);

  return { logs, meta: buildPaginationMeta(total, page, limit) };
};

const getFuelLogById = async (id) => {
  const log = await prisma.fuelLog.findUnique({
    where: { id },
    include: { vehicle: true, trip: true },
  });
  if (!log) throw new ApiError(404, 'Fuel log not found');
  return log;
};

const updateFuelLog = async (id, data) => {
  await getFuelLogById(id);
  return prisma.fuelLog.update({ where: { id }, data });
};

const deleteFuelLog = async (id) => {
  await getFuelLogById(id);
  await prisma.fuelLog.delete({ where: { id } });
};

export { createFuelLog, getFuelLogs, getFuelLogById, updateFuelLog, deleteFuelLog };
