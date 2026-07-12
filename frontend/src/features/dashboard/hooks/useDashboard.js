import { useState, useEffect, useCallback } from 'react';
import { getDashboardKpis, getDashboardAnalytics, getDriverLeaderboard } from '../../../api/dashboard.js';
import { getErrorMessage } from '../../../api/client.js';
import { CHART_SEMANTIC } from '../../../utils/theme.js';
import toast from 'react-hot-toast';

const SPARKLINE_COLORS = {
  activeVehicles: CHART_SEMANTIC.info,
  availableVehicles: CHART_SEMANTIC.success,
  vehiclesInMaintenance: CHART_SEMANTIC.warning,
  activeTrips: CHART_SEMANTIC.info,
  pendingTrips: CHART_SEMANTIC.warning,
  driversOnDuty: CHART_SEMANTIC.success,
};

export function useDashboard() {
  const [kpis, setKpis] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ type: '', status: '', region: '' });

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const [kpiData, analyticsData, leaderboardData] = await Promise.all([
        getDashboardKpis(params),
        getDashboardAnalytics(params),
        getDriverLeaderboard(),
      ]);
      setKpis(kpiData);
      setAnalytics(analyticsData);
      setLeaderboard(leaderboardData);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const getSparkline = (key) => analytics?.sparklines?.[key] || [];

  return {
    kpis,
    analytics,
    leaderboard,
    loading,
    filters,
    setFilters,
    refetch: fetchAll,
    getSparkline,
    sparklineColors: SPARKLINE_COLORS,
  };
}
