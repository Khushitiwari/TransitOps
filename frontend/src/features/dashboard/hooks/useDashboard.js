import { useState, useEffect, useCallback } from 'react';
import { getDashboardKpis } from '../../../api/dashboard.js';
import { getErrorMessage } from '../../../api/client.js';
import toast from 'react-hot-toast';

export function useDashboard() {
  const [kpis, setKpis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ type: '', status: '', region: '' });

  const fetchKpis = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const data = await getDashboardKpis(params);
      setKpis(data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchKpis(); }, [fetchKpis]);

  return { kpis, loading, filters, setFilters, refetch: fetchKpis };
}
