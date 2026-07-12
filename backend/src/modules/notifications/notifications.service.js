import prisma from '../../config/db.js';
import { USER_ROLES } from '../../utils/constants.js';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination.js';
import { notifySafetyAndFleet, userNotificationFilter } from '../../utils/notifications.js';
import { isLicenseExpired } from '../drivers/drivers.service.js';
import ApiError from '../../utils/ApiError.js';

const LICENSE_ALERT_DAYS = 30;

const checkLicenseExpiry = async () => {
  const threshold = new Date();
  threshold.setDate(threshold.getDate() + LICENSE_ALERT_DAYS);

  const drivers = await prisma.driver.findMany({
    where: { licenseExpiryDate: { lte: threshold } },
    orderBy: { licenseExpiryDate: 'asc' },
  });

  const created = [];

  for (const driver of drivers) {
    const expired = isLicenseExpired(driver.licenseExpiryDate);
    const title = expired ? 'License Expired' : 'License Expiring Soon';
    const message = expired
      ? `License EXPIRED for ${driver.name} (${driver.licenseNumber})`
      : `License expiring within ${LICENSE_ALERT_DAYS} days for ${driver.name} (${driver.licenseNumber}) — expires ${driver.licenseExpiryDate.toDateString()}`;

    const existing = await prisma.notification.findFirst({
      where: {
        type: 'LICENSE_EXPIRY',
        relatedEntityId: driver.id,
        createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
    });

    if (!existing) {
      const rows = await notifySafetyAndFleet(null, {
        type: 'LICENSE_EXPIRY',
        title,
        message,
        relatedEntityId: driver.id,
      });
      created.push(...rows);

      await prisma.notificationLog.create({
        data: { driverId: driver.id, type: 'LICENSE_EXPIRY', message },
      });
    }
  }

  return created;
};

const getNotifications = async (userId, role, pagination) => {
  const where = userNotificationFilter(userId, role);
  const { page, limit, skip } = pagination;

  const [notifications, total] = await Promise.all([
    prisma.notification.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.notification.count({ where }),
  ]);

  return { notifications, meta: buildPaginationMeta(total, page, limit) };
};

const getUnreadCount = async (userId, role) =>
  prisma.notification.count({
    where: { ...userNotificationFilter(userId, role), isRead: false },
  });

const markAsRead = async (id, userId, role) => {
  const notification = await prisma.notification.findFirst({
    where: { id, ...userNotificationFilter(userId, role) },
  });
  if (!notification) throw new ApiError(404, 'Notification not found');

  return prisma.notification.update({
    where: { id },
    data: { isRead: true },
  });
};

const markAllAsRead = async (userId, role) => {
  const result = await prisma.notification.updateMany({
    where: { ...userNotificationFilter(userId, role), isRead: false },
    data: { isRead: true },
  });
  return result.count;
};

const getComplianceAlerts = async () => {
  const threshold = new Date();
  threshold.setDate(threshold.getDate() + LICENSE_ALERT_DAYS);

  return prisma.driver.findMany({
    where: { licenseExpiryDate: { lte: threshold } },
    orderBy: { licenseExpiryDate: 'asc' },
    select: {
      id: true,
      name: true,
      licenseNumber: true,
      licenseExpiryDate: true,
      status: true,
    },
  });
};

export {
  checkLicenseExpiry,
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  getComplianceAlerts,
};
