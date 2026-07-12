import { useState, useEffect, useCallback } from 'react';
import { getMaintenanceLogs, createMaintenanceLog, closeMaintenanceLog } from '../../../api/maintenance.js';
import { getVehicles } from '../../../api/vehicles.js';
import { getErrorMessage } from '../../../api/client.js';
import toast from 'react-hot-toast';

export function useMaintenance() {
  const [logs, setLogs] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getMaintenanceLogs({ limit: 100 });
      setLogs(result.logs || result);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchVehicles = useCallback(async () => {
    try {
      const result = await getVehicles({ limit: 100 });
      setVehicles(result.vehicles || result);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }, []);

  useEffect(() => { fetchLogs(); fetchVehicles(); }, [fetchLogs, fetchVehicles]);

  const createLog = async (data) => {
    await createMaintenanceLog(data);
    toast.success('Maintenance record created');
    fetchLogs();
    fetchVehicles();
  };

  const closeLog = async (id) => {
    await closeMaintenanceLog(id);
    toast.success('Maintenance record closed');
    fetchLogs();
    fetchVehicles();
  };

  return { logs, vehicles, loading, createLog, closeLog, refetch: fetchLogs };
}
