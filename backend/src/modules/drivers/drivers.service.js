import { DRIVER_STATUS } from '../../utils/constants.js';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination.js';
import { parseOrderBy } from '../../utils/sorting.js';
import prisma from '../../config/db.js';
import ApiError from '../../utils/ApiError.js';
import { logAudit } from '../../utils/audit.js';

const DRIVER_SORT_FIELDS = ['createdAt', 'name', 'licenseNumber', 'licenseExpiryDate', 'safetyScore', 'status'];

const LICENSE_ALERT_DAYS = 30;
const LOW_SAFETY_SCORE_THRESHOLD = 60;

const buildDriverFilters = (filters) => {
  const where = {};
  if (filters.status) where.status = filters.status;
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { licenseNumber: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  if (filters.compliance === 'expired') {
    where.licenseExpiryDate = { lte: new Date() };
  } else if (filters.compliance === 'expiring_soon') {
    const now = new Date();
    const threshold = new Date();
    threshold.setDate(threshold.getDate() + LICENSE_ALERT_DAYS);
    where.licenseExpiryDate = { gt: now, lte: threshold };
  } else if (filters.compliance === 'valid') {
    const threshold = new Date();
    threshold.setDate(threshold.getDate() + LICENSE_ALERT_DAYS);
    where.licenseExpiryDate = { gt: threshold };
    where.status = { not: DRIVER_STATUS.SUSPENDED };
  } else if (filters.compliance === 'suspended') {
    where.status = DRIVER_STATUS.SUSPENDED;
  } else if (filters.compliance === 'low_safety_score') {
    where.safetyScore = { lt: LOW_SAFETY_SCORE_THRESHOLD };
  }

  return where;
};

const isLicenseExpired = (licenseExpiryDate) => new Date(licenseExpiryDate) <= new Date();

const attachLicenseFlag = (driver) => ({
  ...driver,
  isLicenseExpired: isLicenseExpired(driver.licenseExpiryDate),
});

const createDriver = async (data, userId) => {
  const payload = {
    ...data,
    licenseNumber: data.licenseNumber?.trim(),
  };

  try {
    const driver = await prisma.$transaction(async (tx) => {
      const created = await tx.driver.create({ data: payload });
      await logAudit(tx, {
        userId,
        action: 'CREATE',
        entityType: 'Driver',
        entityId: created.id,
        details: { name: created.name, licenseNumber: created.licenseNumber },
      });
      return created;
    });
    return attachLicenseFlag(driver);
  } catch (err) {
    if (err.code === 'P2002') {
      throw new ApiError(409, 'License number already exists');
    }
    throw err;
  }
};

const getDrivers = async (filters, pagination) => {
  const where = buildDriverFilters(filters);
  const { page, limit, skip } = pagination;

  const [drivers, total] = await Promise.all([
    prisma.driver.findMany({
      where,
      skip,
      take: limit,
      orderBy: parseOrderBy(filters, DRIVER_SORT_FIELDS),
    }),
    prisma.driver.count({ where }),
  ]);

  return {
    drivers: drivers.map(attachLicenseFlag),
    meta: buildPaginationMeta(total, page, limit),
  };
};

const getAvailableDrivers = async () => {
  const drivers = await prisma.driver.findMany({
    where: {
      status: DRIVER_STATUS.AVAILABLE,
      licenseExpiryDate: { gt: new Date() },
    },
    orderBy: { name: 'asc' },
  });
  return drivers.map(attachLicenseFlag);
};

const getDriverById = async (id) => {
  const driver = await prisma.driver.findUnique({ where: { id } });
  if (!driver) throw new ApiError(404, 'Driver not found');
  return attachLicenseFlag(driver);
};

const updateDriver = async (id, data, userId) => {
  await getDriverById(id);
  try {
    const driver = await prisma.driver.update({ where: { id }, data });
    await logAudit(null, {
      userId,
      action: 'UPDATE',
      entityType: 'Driver',
      entityId: id,
      details: data,
    });
    return attachLicenseFlag(driver);
  } catch (err) {
    if (err.code === 'P2002') {
      throw new ApiError(409, 'License number already exists');
    }
    throw err;
  }
};

const updateDriverStatus = async (id, data) => {
  await getDriverById(id);
  const driver = await prisma.driver.update({ where: { id }, data });
  return attachLicenseFlag(driver);
};

const deleteDriver = async (id, userId) => {
  const driver = await getDriverById(id);
  try {
    await prisma.driver.delete({ where: { id } });
    await logAudit(null, {
      userId,
      action: 'DELETE',
      entityType: 'Driver',
      entityId: id,
      details: { name: driver.name, licenseNumber: driver.licenseNumber },
    });
  } catch (err) {
    if (err.code === 'P2003') {
      throw new ApiError(409, 'Cannot delete driver with associated records');
    }
    throw err;
  }
};

export { createDriver, getDrivers, getAvailableDrivers, getDriverById, updateDriver, updateDriverStatus, deleteDriver, isLicenseExpired };
