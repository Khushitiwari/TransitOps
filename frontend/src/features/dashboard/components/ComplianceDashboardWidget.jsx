import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import Card from '../../../components/ui/Card.jsx';
import { Skeleton } from '../../../components/ui/Skeleton.jsx';
import { getComplianceStats } from '../../../api/dashboard.js';
import { ROUTES } from '../../../utils/constants.js';
import { LICENSE_STATUS_STYLES } from '../../../utils/compliance.js';
import { text } from '../../../utils/theme.js';

const STAT_ITEMS = [
  { key: 'valid', label: 'Valid License', compliance: 'valid', styleKey: 'valid' },
  { key: 'expiringSoon', label: 'Expiring ≤30 Days', compliance: 'expiring_soon', styleKey: 'expiring' },
  { key: 'expired', label: 'Expired', compliance: 'expired', styleKey: 'expired' },
  { key: 'suspended', label: 'Suspended', compliance: 'suspended', styleKey: 'expired' },
];

export default function ComplianceDashboardWidget() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getComplianceStats()
      .then(setStats)
      .catch(() => setStats({ valid: 0, expiringSoon: 0, expired: 0, suspended: 0 }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Card className="p-5">
        <Skeleton className="mb-4 h-6 w-48" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center gap-2">
        <ShieldCheck size={20} className="text-emerald-600 dark:text-emerald-400" />
        <h3 className={`text-sm font-semibold ${text.primary}`}>Driver Compliance</h3>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STAT_ITEMS.map((item) => {
          const style = LICENSE_STATUS_STYLES[item.styleKey] || LICENSE_STATUS_STYLES.valid;
          const count = stats?.[item.key] ?? 0;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => navigate(`${ROUTES.DRIVERS}?compliance=${item.compliance}`)}
              className={`rounded-xl border p-4 text-left transition hover:shadow-md ${style.border} ${style.bg}`}
            >
              <p className={`text-2xl font-bold tabular-nums ${style.text}`}>{count}</p>
              <p className={`mt-1 text-xs font-medium ${text.secondary}`}>{item.label}</p>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
