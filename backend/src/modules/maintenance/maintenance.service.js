import { VEHICLE_STATUS, MAINTENANCE_STATUS } from '../../utils/constants.js';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination.js';
import { notifyFleetManagers } from '../../utils/notifications.js';
import { logAudit } from '../../utils/audit.js';
import prisma from '../../config/db.js';
import ApiError from '../../utils/ApiError.js';

const createMaintenanceLog = async (data, userId) => {
  return prisma.$transaction(async (tx) => {
    const vehicle = await tx.vehicle.findUnique({ where: { id: data.vehicleId } });
    if (!vehicle) throw new ApiError(404, 'Vehicle not found');
    if (vehicle.status === VEHICLE_STATUS.ON_TRIP) {
      throw new ApiError(422, 'Cannot service a vehicle that is currently on a trip');
    }
    if (vehicle.status === VEHICLE_STATUS.RETIRED) {
      throw new ApiError(422, 'Cannot service a retired vehicle');
    }

    await tx.vehicle.update({
      where: { id: data.vehicleId },
      data: { status: VEHICLE_STATUS.IN_SHOP },
    });

    const log = await tx.maintenanceLog.create({
      data: {
        ...data,
        status: MAINTENANCE_STATUS.ACTIVE,
        startDate: data.startDate || new Date(),
      },
      include: { vehicle: { select: { id: true, name: true, status: true } } },
    });

    await notifyFleetManagers(tx, {
      type: 'MAINTENANCE',
      title: 'Vehicle In Shop',
      message: `${vehicle.name} (${vehicle.registrationNumber}) entered maintenance: ${data.type}`,
      relatedEntityId: log.id,
    });

    await logAudit(tx, {
      userId,
      action: 'CREATE',
      entityType: 'MaintenanceLog',
      entityId: log.id,
      details: { vehicleId: data.vehicleId, type: data.type },
    });

    return log;
  });
};

const closeMaintenanceLog = async (id, userId) => {
  return prisma.$transaction(async (tx) => {
    const log = await tx.maintenanceLog.findUnique({
      where: { id },
      include: { vehicle: true },
    });
    if (!log) throw new ApiError(404, 'Maintenance log not found');
    if (log.status === MAINTENANCE_STATUS.CLOSED) {
      throw new ApiError(422, 'Maintenance log is already closed');
    }

    if (log.vehicle.status !== VEHICLE_STATUS.RETIRED) {
      await tx.vehicle.update({
        where: { id: log.vehicleId },
        data: {
          status: VEHICLE_STATUS.AVAILABLE,
          lastServiceOdometer: log.vehicle.odometer,
        },
      });
    }

    const updated = await tx.maintenanceLog.update({
      where: { id },
      data: { status: MAINTENANCE_STATUS.CLOSED, endDate: new Date() },
      include: { vehicle: { select: { id: true, name: true, status: true } } },
    });

    await logAudit(tx, {
      userId,
      action: 'CLOSE',
      entityType: 'MaintenanceLog',
      entityId: id,
      details: { vehicleId: log.vehicleId, type: log.type },
    });

    return updated;
  });
};

const updateMaintenanceLog = async (id, data, userId) => {
  return prisma.$transaction(async (tx) => {
    const log = await tx.maintenanceLog.findUnique({
      where: { id },
      include: { vehicle: true },
    });
    if (!log) throw new ApiError(404, 'Maintenance log not found');
    if (log.status === MAINTENANCE_STATUS.CLOSED) {
      throw new ApiError(422, 'Cannot edit a closed maintenance log');
    }

    const updated = await tx.maintenanceLog.update({
      where: { id },
      data,
      include: { vehicle: { select: { id: true, name: true, registrationNumber: true, status: true } } },
    });

    await logAudit(tx, {
      userId,
      action: 'UPDATE',
      entityType: 'MaintenanceLog',
      entityId: id,
      details: data,
    });

    return updated;
  });
};

const deleteMaintenanceLog = async (id, userId) => {
  return prisma.$transaction(async (tx) => {
    const log = await tx.maintenanceLog.findUnique({
      where: { id },
      include: { vehicle: true },
    });
    if (!log) throw new ApiError(404, 'Maintenance log not found');

    if (log.status === MAINTENANCE_STATUS.ACTIVE && log.vehicle.status !== VEHICLE_STATUS.RETIRED) {
      await tx.vehicle.update({
        where: { id: log.vehicleId },
        data: { status: VEHICLE_STATUS.AVAILABLE },
      });
    }

    await tx.maintenanceLog.delete({ where: { id } });

    await logAudit(tx, {
      userId,
      action: 'DELETE',
      entityType: 'MaintenanceLog',
      entityId: id,
      details: { vehicleId: log.vehicleId, type: log.type, status: log.status },
    });
  });
};

const getMaintenanceLogs = async (filters, pagination) => {
  const where = {};
  if (filters.vehicleId) where.vehicleId = filters.vehicleId;
  if (filters.status) where.status = filters.status;

  const { page, limit, skip } = pagination;

  const [logs, total] = await Promise.all([
    prisma.maintenanceLog.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { vehicle: { select: { id: true, name: true, registrationNumber: true } } },
    }),
    prisma.maintenanceLog.count({ where }),
  ]);

  return { logs, meta: buildPaginationMeta(total, page, limit) };
};

const getMaintenanceLogById = async (id) => {
  const log = await prisma.maintenanceLog.findUnique({
    where: { id },
    include: { vehicle: true },
  });
  if (!log) throw new ApiError(404, 'Maintenance log not found');
  return log;
};

export { createMaintenanceLog, updateMaintenanceLog, closeMaintenanceLog, deleteMaintenanceLog, getMaintenanceLogs, getMaintenanceLogById };
