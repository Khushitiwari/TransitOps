import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import Card from '../../../components/ui/Card.jsx';
import Button from '../../../components/ui/Button.jsx';
import { getComplianceAlerts, checkLicenseExpiry } from '../../../api/notifications.js';
import { formatDate } from '../../../utils/format.js';
import { getLicenseComplianceStatus, LICENSE_STATUS_STYLES } from '../../../utils/compliance.js';
import { getErrorMessage } from '../../../api/client.js';
import { useCan } from '../../../utils/permissions.js';
import toast from 'react-hot-toast';
import { text } from '../../../utils/theme.js';

export default function ComplianceAlertsWidget({ driversFallback = [] }) {
  const canTrigger = useCan('drivers', 'run-license-check');
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAlerts = async () => {
    setLoading(true);
    try {
      const data = await getComplianceAlerts();
      setAlerts(data);
    } catch {
      const fallback = driversFallback.filter((d) => {
        const status = getLicenseComplianceStatus(d.licenseExpiryDate);
        return status === 'expired' || status === 'expiring';
      });
      setAlerts(fallback);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAlerts(); }, [driversFallback.length]);

  const handleCheck = async () => {
    try {
      const result = await checkLicenseExpiry();
      toast.success(result.message || 'License check completed');
      loadAlerts();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return null;
  if (alerts.length === 0) return null;

  return (
    <Card className="mb-6 border-amber-200 bg-amber-50/50 dark:border-amber-900 dark:bg-amber-950/20">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle size={18} className="text-amber-600 dark:text-amber-400" />
          <h3 className={`font-semibold ${text.primary}`}>Compliance Alerts</h3>
          <span className="rounded-full bg-amber-200 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900 dark:text-amber-200">
            {alerts.length}
          </span>
        </div>
        {canTrigger && (
          <Button size="sm" variant="secondary" onClick={handleCheck}>Run License Check</Button>
        )}
      </div>
      <ul className="space-y-2">
        {alerts.slice(0, 5).map((d) => {
          const licenseStatus = getLicenseComplianceStatus(d.licenseExpiryDate);
          const style = LICENSE_STATUS_STYLES[licenseStatus];
          return (
            <li key={d.id} className="flex items-center justify-between text-sm">
              <span className={`font-medium ${text.primary}`}>{d.name}</span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${style.bg} ${style.text}`}>
                {d.licenseNumber} — {style.label} {formatDate(d.licenseExpiryDate)}
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
