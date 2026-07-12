import { DRIVER_STATUS } from '../../utils/constants.js';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination.js';
import { parseOrderBy } from '../../utils/sorting.js';
import prisma from '../../config/db.js';
import ApiError from '../../utils/ApiError.js';

const DRIVER_SORT_FIELDS = ['createdAt', 'name', 'licenseNumber', 'licenseExpiryDate', 'safetyScore', 'status'];

const buildDriverFilters = (filters) => {
  const where = {};
  if (filters.status) where.status = filters.status;
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { licenseNumber: { contains: filters.search, mode: 'insensitive' } },
    ];
  }
  return where;
};

const isLicenseExpired = (licenseExpiryDate) => new Date(licenseExpiryDate) <= new Date();

const attachLicenseFlag = (driver) => ({
  ...driver,
  isLicenseExpired: isLicenseExpired(driver.licenseExpiryDate),
});

const createDriver = async (data) => {
  try {
    const driver = await prisma.driver.create({ data });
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

const updateDriver = async (id, data) => {
  await getDriverById(id);
  try {
    const driver = await prisma.driver.update({ where: { id }, data });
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

const deleteDriver = async (id) => {
  await getDriverById(id);
  try {
    await prisma.driver.delete({ where: { id } });
  } catch (err) {
    if (err.code === 'P2003') {
      throw new ApiError(409, 'Cannot delete driver with associated records');
    }
    throw err;
  }
};

export { createDriver, getDrivers, getAvailableDrivers, getDriverById, updateDriver, updateDriverStatus, deleteDriver, isLicenseExpired };
