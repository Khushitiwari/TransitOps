import { useState, useEffect, useCallback } from 'react';
import { getFuelLogs, createFuelLog } from '../../../api/fuel.js';
import { getExpenses, createExpense } from '../../../api/expenses.js';
import { getVehicles, getVehicleCostSummary } from '../../../api/vehicles.js';
import { getErrorMessage } from '../../../api/client.js';
import { useCan } from '../../../utils/permissions.js';
import toast from 'react-hot-toast';

export function useFuelExpenses() {
  const canViewCost = useCan('vehicles', 'view-cost-summary');
  const [fuelLogs, setFuelLogs] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [costSummary, setCostSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [fuel, exp, veh] = await Promise.all([
        getFuelLogs({ limit: 100 }),
        getExpenses({ limit: 100 }),
        getVehicles({ limit: 100 }),
      ]);
      setFuelLogs(fuel.logs || fuel);
      setExpenses(exp.expenses || exp);
      setVehicles(veh.vehicles || veh);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  useEffect(() => {
    if (!selectedVehicle || !canViewCost) { setCostSummary(null); return; }
    getVehicleCostSummary(selectedVehicle).then(setCostSummary).catch((err) => toast.error(getErrorMessage(err)));
  }, [selectedVehicle, canViewCost]);

  const addFuel = async (data) => { await createFuelLog(data); toast.success('Fuel log added'); fetchAll(); };
  const addExpense = async (data) => { await createExpense(data); toast.success('Expense added'); fetchAll(); };

  return { fuelLogs, expenses, vehicles, costSummary, loading, selectedVehicle, setSelectedVehicle, addFuel, addExpense, refetch: fetchAll };
}
