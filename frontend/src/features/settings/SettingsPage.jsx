import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import Button from '../../components/ui/Button.jsx';
import { getSettings, updateSettings } from '../../api/settings.js';
import { getErrorMessage } from '../../api/client.js';
import { useCan } from '../../utils/permissions.js';
import {
  buildRbacTable,
  RBAC_SECTIONS,
  CURRENCY_OPTIONS,
  DISTANCE_UNIT_OPTIONS,
} from '../../utils/rbacTable.js';
import { text, border } from '../../utils/theme.js';

const settingsSchema = z.object({
  depotName: z.string().min(1, 'Depot name is required'),
  currency: z.enum(['INR', 'USD', 'EUR', 'GBP']),
  distanceUnit: z.enum(['KILOMETERS', 'MILES']),
});

function RbacCell({ value }) {
  if (value === 'write') {
    return <span className="font-semibold text-emerald-600 dark:text-emerald-400">✓</span>;
  }
  if (value === 'view') {
    return <span className={text.muted}>View</span>;
  }
  return <span className="text-slate-300 dark:text-slate-600">–</span>;
}

export default function SettingsPage() {
  const canEdit = useCan('settings', 'edit');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const rbacRows = buildRbacTable();

  const form = useForm({
    resolver: zodResolver(settingsSchema),
    defaultValues: { depotName: '', currency: 'INR', distanceUnit: 'KILOMETERS' },
  });

  useEffect(() => {
    getSettings()
      .then((data) => form.reset({
        depotName: data.depotName,
        currency: data.currency,
        distanceUnit: data.distanceUnit,
      }))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [form]);

  const handleSave = async (data) => {
    setSaving(true);
    try {
      await updateSettings(data);
      toast.success('Settings saved successfully');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="Settings" subtitle="Organization preferences and access overview" />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className={`mb-4 text-lg font-semibold ${text.primary}`}>General</h2>
          {loading ? (
            <div className={`py-8 text-center text-sm ${text.muted}`}>Loading settings…</div>
          ) : (
            <form onSubmit={form.handleSubmit(handleSave)} className="space-y-4">
              <Input
                label="Depot Name"
                disabled={!canEdit}
                error={form.formState.errors.depotName?.message}
                {...form.register('depotName')}
              />
              <Select
                label="Currency"
                disabled={!canEdit}
                error={form.formState.errors.currency?.message}
                {...form.register('currency')}
              >
                {CURRENCY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </Select>
              <Select
                label="Distance Unit"
                disabled={!canEdit}
                error={form.formState.errors.distanceUnit?.message}
                {...form.register('distanceUnit')}
              >
                {DISTANCE_UNIT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </Select>
              {canEdit && (
                <Button type="submit" loading={saving}>Save changes</Button>
              )}
            </form>
          )}
        </Card>

        <Card>
          <h2 className={`mb-4 text-lg font-semibold ${text.primary}`}>Role-Based Access</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className={`border-b ${border.default}`}>
                  <th className={`pb-3 pr-4 text-left font-medium ${text.muted}`}>Role</th>
                  {RBAC_SECTIONS.map((section) => (
                    <th key={section.key} className={`pb-3 px-2 text-center font-medium ${text.muted}`}>
                      {section.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rbacRows.map((row) => (
                  <tr key={row.role} className={`border-b last:border-0 ${border.default}`}>
                    <td className={`py-3 pr-4 font-medium ${text.primary}`}>{row.label}</td>
                    {row.cells.map((cell) => (
                      <td key={cell.section} className="py-3 px-2 text-center">
                        <RbacCell value={cell.value} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={`mt-4 text-xs ${text.muted}`}>
            Permissions are enforced by the system and shown here for reference.
          </p>
        </Card>
      </div>
    </div>
  );
}
