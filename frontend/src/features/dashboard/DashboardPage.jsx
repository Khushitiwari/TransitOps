import { motion } from 'framer-motion';
import { Truck, CheckCircle, Wrench, Route, Clock, Users } from 'lucide-react';
import StatCard from '../../components/ui/StatCard.jsx';
import Select from '../../components/ui/Select.jsx';
import { SkeletonCards } from '../../components/ui/Skeleton.jsx';
import FleetStatusChart from './components/FleetStatusChart.jsx';
import FleetUtilizationGauge from './components/FleetUtilizationGauge.jsx';
import TripsTrendChart from './components/TripsTrendChart.jsx';
import ComplianceChart from './components/ComplianceChart.jsx';
import DriverLeaderboard from './components/DriverLeaderboard.jsx';
import ComplianceDashboardWidget from './components/ComplianceDashboardWidget.jsx';
import { useDashboard } from './hooks/useDashboard.js';
import { VEHICLE_STATUS } from '../../utils/constants.js';
import { useDashboardConfig, useCanViewComplianceWidget } from '../../utils/permissions.js';

const KPI_CATALOG = {
  activeVehicles: { title: 'Active Vehicles', icon: Truck, accent: 'text-blue-600', valueKey: 'activeVehicles' },
  availableVehicles: { title: 'Available', icon: CheckCircle, accent: 'text-emerald-600', valueKey: 'availableVehicles' },
  vehiclesInMaintenance: { title: 'In Maintenance', icon: Wrench, accent: 'text-amber-600', valueKey: 'vehiclesInMaintenance' },
  activeTrips: { title: 'Active Trips', icon: Route, accent: 'text-blue-600', valueKey: 'activeTrips' },
  pendingTrips: { title: 'Pending Trips', icon: Clock, accent: 'text-amber-600', valueKey: 'pendingTrips' },
  driversOnDuty: { title: 'Drivers On Duty', icon: Users, accent: 'text-emerald-600', valueKey: 'driversOnDuty' },
};

export default function DashboardPage() {
  const { kpis, analytics, leaderboard, loading, filters, setFilters, getSparkline, sparklineColors } = useDashboard();
  const { kpis: allowedKpis, charts: allowedCharts } = useDashboardConfig();
  const showCompliance = useCanViewComplianceWidget();

  const statItems = allowedKpis
    .map((key) => {
      const def = KPI_CATALOG[key];
      if (!def) return null;
      return {
        kpiKey: key,
        title: def.title,
        value: kpis?.[def.valueKey],
        icon: def.icon,
        accent: def.accent,
        sparklineData: getSparkline(def.valueKey),
        sparklineColor: sparklineColors[key],
      };
    })
    .filter(Boolean);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <Select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })} className="w-40">
          <option value="">All Types</option>
          <option value="Heavy Truck">Heavy Truck</option>
          <option value="Medium Truck">Medium Truck</option>
          <option value="Light Van">Light Van</option>
        </Select>
        <Select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="w-40">
          <option value="">All Statuses</option>
          {Object.values(VEHICLE_STATUS).map((s) => <option key={s} value={s}>{s}</option>)}
        </Select>
        <Select value={filters.region} onChange={(e) => setFilters({ ...filters, region: e.target.value })} className="w-40">
          <option value="">All Regions</option>
          <option value="West">West</option>
          <option value="North">North</option>
          <option value="South">South</option>
          <option value="East">East</option>
        </Select>
      </div>

      {loading ? (
        <SkeletonCards count={Math.max(statItems.length, 2)} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
          {statItems.map(({ kpiKey, ...cardProps }, i) => (
            <StatCard key={kpiKey} {...cardProps} delay={i * 80} />
          ))}
        </div>
      )}

      {!loading && kpis && allowedCharts.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          {allowedCharts.includes('fleetStatus') && (
            <FleetStatusChart fleetStatus={kpis.fleetStatus} />
          )}
          {allowedCharts.includes('fleetUtilization') && (
            <FleetUtilizationGauge utilization={kpis.fleetUtilization} />
          )}
          {allowedCharts.includes('tripsTrend') && (
            <TripsTrendChart tripsTrend={analytics?.tripsTrend} />
          )}
          {allowedCharts.includes('compliance') && (
            <ComplianceChart compliance={analytics?.compliance} />
          )}
        </div>
      )}

      {showCompliance && <ComplianceDashboardWidget />}

      <DriverLeaderboard drivers={leaderboard} loading={loading} />
    </motion.div>
  );
}
