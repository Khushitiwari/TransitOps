import { VEHICLE_STATUS } from '../../utils/constants.js';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination.js';
import { parseOrderBy } from '../../utils/sorting.js';
import prisma from '../../config/db.js';
import ApiError from '../../utils/ApiError.js';
import { logAudit } from '../../utils/audit.js';

const VEHICLE_SORT_FIELDS = ['createdAt', 'registrationNumber', 'name', 'type', 'status', 'region', 'odometer', 'acquisitionCost'];

const buildVehicleFilters = (filters) => {
  const where = {};
  if (filters.status) where.status = filters.status;
  if (filters.type) where.type = filters.type;
  if (filters.region) where.region = filters.region;
  if (filters.search) {
    where.registrationNumber = { contains: filters.search, mode: 'insensitive' };
  }
  return where;
};

const createVehicle = async (data, userId) => {
  try {
    const vehicle = await prisma.vehicle.create({ data });
    await logAudit(null, {
      userId,
      action: 'CREATE',
      entityType: 'Vehicle',
      entityId: vehicle.id,
      details: { registrationNumber: vehicle.registrationNumber, name: vehicle.name },
    });
    return vehicle;
  } catch (err) {
    if (err.code === 'P2002') {
      throw new ApiError(409, 'Registration number already exists');
    }
    throw err;
  }
};

const getVehicles = async (filters, pagination) => {
  const where = buildVehicleFilters(filters);
  const { page, limit, skip } = pagination;

  const [vehicles, total] = await Promise.all([
    prisma.vehicle.findMany({
      where,
      skip,
      take: limit,
      orderBy: parseOrderBy(filters, VEHICLE_SORT_FIELDS),
    }),
    prisma.vehicle.count({ where }),
  ]);

  return { vehicles, meta: buildPaginationMeta(total, page, limit) };
};

const getAvailableVehicles = async () => {
  return prisma.vehicle.findMany({
    where: { status: VEHICLE_STATUS.AVAILABLE },
    orderBy: { name: 'asc' },
  });
};

const getVehicleById = async (id) => {
  const vehicle = await prisma.vehicle.findUnique({ where: { id } });
  if (!vehicle) throw new ApiError(404, 'Vehicle not found');
  return vehicle;
};

const updateVehicle = async (id, data, userId) => {
  await getVehicleById(id);
  try {
    const vehicle = await prisma.vehicle.update({ where: { id }, data });
    await logAudit(null, {
      userId,
      action: 'UPDATE',
      entityType: 'Vehicle',
      entityId: id,
      details: data,
    });
    return vehicle;
  } catch (err) {
    if (err.code === 'P2002') {
      throw new ApiError(409, 'Registration number already exists');
    }
    throw err;
  }
};

const deleteVehicle = async (id, userId) => {
  const vehicle = await getVehicleById(id);
  try {
    await prisma.vehicle.delete({ where: { id } });
    await logAudit(null, {
      userId,
      action: 'DELETE',
      entityType: 'Vehicle',
      entityId: id,
      details: { registrationNumber: vehicle.registrationNumber, name: vehicle.name },
    });
  } catch (err) {
    if (err.code === 'P2003') {
      throw new ApiError(409, 'Cannot delete vehicle with associated records');
    }
    throw err;
  }
};

const getVehicleCostSummary = async (vehicleId) => {
  await getVehicleById(vehicleId);

  const [fuelAgg, maintenanceAgg, expenseAgg] = await Promise.all([
    prisma.fuelLog.aggregate({ where: { vehicleId }, _sum: { cost: true } }),
    prisma.maintenanceLog.aggregate({ where: { vehicleId }, _sum: { cost: true } }),
    prisma.expense.aggregate({ where: { vehicleId }, _sum: { amount: true } }),
  ]);

  const totalFuelCost = fuelAgg._sum.cost || 0;
  const totalMaintenanceCost = maintenanceAgg._sum.cost || 0;
  const totalExpenses = expenseAgg._sum.amount || 0;
  const totalOperationalCost = totalFuelCost + totalMaintenanceCost + totalExpenses;

  return { totalFuelCost, totalMaintenanceCost, totalExpenses, totalOperationalCost };
};

export { createVehicle, getVehicles, getAvailableVehicles, getVehicleById, updateVehicle, deleteVehicle, getVehicleCostSummary, buildVehicleFilters };
