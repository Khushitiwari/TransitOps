import { ScrollText } from 'lucide-react';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Select from '../../components/ui/Select.jsx';
import Input from '../../components/ui/Input.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import ActivityFeed from './components/ActivityFeed.jsx';
import { useActivityLog } from './hooks/useActivityLog.js';

const ENTITY_TYPES = ['', 'Trip', 'Vehicle', 'Driver', 'MaintenanceLog'];

export default function ActivityPage() {
  const { items: logs, loading, refetching, filters, setFilters } = useActivityLog();

  return (
    <div>
      <PageHeader
        title="Activity Log"
        subtitle="Audit trail of fleet actions and changes"
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <Input
          placeholder="Search user, action, entity..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          className="w-64"
        />
        <Select
          value={filters.entityType}
          onChange={(e) => setFilters({ ...filters, entityType: e.target.value })}
          className="w-48"
        >
          {ENTITY_TYPES.map((t) => (
            <option key={t || 'all'} value={t}>{t || 'All entity types'}</option>
          ))}
        </Select>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : logs.length === 0 ? (
        <EmptyState
          icon={ScrollText}
          title="No activity yet"
          message="Actions like dispatching trips or editing vehicles will appear here."
        />
      ) : (
        <div className={`relative rounded-xl border border-slate-200 bg-white px-4 dark:border-slate-700 dark:bg-slate-900 ${refetching ? 'opacity-60' : ''}`}>
          {refetching && (
            <div className="absolute inset-x-0 top-0 h-0.5 overflow-hidden rounded-t-xl bg-slate-100 dark:bg-slate-800">
              <div className="h-full w-1/3 animate-pulse bg-emerald-500" />
            </div>
          )}
          <ActivityFeed logs={logs} />
        </div>
      )}
    </div>
  );
}
