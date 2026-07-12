/** Returns true when odometer crossed the maintenance interval since last service. */
export function isMaintenanceDue(vehicle) {
  if (!vehicle) return false;
  const interval = vehicle.maintenanceIntervalKm ?? 10000;
  const lastService = vehicle.lastServiceOdometer ?? 0;
  return vehicle.odometer - lastService >= interval;
}
