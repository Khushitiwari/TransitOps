import { notifyFleetManagers } from './notifications.js';

/** Returns true when odometer crossed the maintenance interval since last service. */
export function isMaintenanceDue(vehicle) {
  const interval = vehicle.maintenanceIntervalKm ?? 10000;
  const lastService = vehicle.lastServiceOdometer ?? 0;
  return vehicle.odometer - lastService >= interval;
}

export async function notifyMaintenanceDueIfNeeded(tx, vehicle) {
  if (!isMaintenanceDue(vehicle)) return;

  const existing = await tx.notification.findFirst({
    where: {
      type: 'MAINTENANCE',
      relatedEntityId: vehicle.id,
      createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    },
  });
  if (existing) return;

  await notifyFleetManagers(tx, {
    type: 'MAINTENANCE',
    title: 'Vehicle Due for Service',
    message: `${vehicle.name} (${vehicle.registrationNumber}) is due for service — odometer ${vehicle.odometer} km`,
    relatedEntityId: vehicle.id,
  });
}
