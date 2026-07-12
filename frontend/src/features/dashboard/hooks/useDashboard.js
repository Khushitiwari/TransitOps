import { useState, useEffect, useCallback } from 'react';
import { getDashboardKpis, getDriverLeaderboard } from '../../../api/dashboard.js';
import { getErrorMessage } from '../../../api/client.js';
import toast from 'react-hot-toast';

export function useDashboard() {
  const [kpis, setKpis] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ type: '', status: '', region: '' });

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const [kpiData, leaderboardData] = await Promise.all([
        getDashboardKpis(params),
        getDriverLeaderboard(),
      ]);
      setKpis(kpiData);
      setLeaderboard(leaderboardData);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  return { kpis, leaderboard, loading, filters, setFilters, refetch: fetchAll };
}
