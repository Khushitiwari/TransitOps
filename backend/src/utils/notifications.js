import prisma from '../config/db.js';
import { USER_ROLES } from './constants.js';

const getClient = (tx) => tx ?? prisma;

const createRoleNotification = (tx, { roleTarget, type, title, message, relatedEntityId = null }) =>
  getClient(tx).notification.create({
    data: { roleTarget, type, title, message, relatedEntityId },
  });

const createNotificationsForRoles = (tx, roles, data) =>
  Promise.all(roles.map((roleTarget) => createRoleNotification(tx, { ...data, roleTarget })));

const notifyFleetManagers = (tx, data) =>
  createNotificationsForRoles(tx, [USER_ROLES.FLEET_MANAGER], data);

const notifySafetyAndFleet = (tx, data) =>
  createNotificationsForRoles(tx, [USER_ROLES.SAFETY_OFFICER, USER_ROLES.FLEET_MANAGER], data);

const userNotificationFilter = (userId, role) => ({
  OR: [{ userId }, { roleTarget: role }],
});

export {
  createRoleNotification,
  createNotificationsForRoles,
  notifyFleetManagers,
  notifySafetyAndFleet,
  userNotificationFilter,
};
