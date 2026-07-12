import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Tabs from '../../components/ui/Tabs.jsx';
import Table from '../../components/ui/Table.jsx';
import Button from '../../components/ui/Button.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { SkeletonTable } from '../../components/ui/Skeleton.jsx';
import CostSummaryWidget from './components/CostSummaryWidget.jsx';
import { useFuelExpenses } from './hooks/useFuelExpenses.js';
import { EXPENSE_TYPE } from '../../utils/constants.js';
import { useCan, useIsViewOnly } from '../../utils/permissions.js';
import { formatCurrency, formatDate } from '../../utils/format.js';
import { getErrorMessage } from '../../api/client.js';
import toast from 'react-hot-toast';
import { Fuel } from 'lucide-react';
import { text } from '../../utils/theme.js';
import { ViewOnlyBadge } from '../../components/layout/PageHeader.jsx';

const fuelSchema = z.object({
  vehicleId: z.string().min(1),
  liters: z.coerce.number().positive(),
  cost: z.coerce.number().min(0),
  date: z.string().optional(),
});

const expenseSchema = z.object({
  vehicleId: z.string().min(1),
  type: z.string().min(1),
  amount: z.coerce.number().positive(),
  description: z.string().optional(),
  date: z.string().optional(),
});

function EntryModal({ open, onClose, title, schema, fields, onSubmit, loading }) {
  const { register, handleSubmit, reset } = useForm({ resolver: zodResolver(schema) });
  const submit = async (data) => {
    try {
      await onSubmit(data);
      reset();
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };
  return (
    <Modal open={open} onClose={onClose} title={title} size="md">
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        {fields(register)}
        <div className="flex justify-end gap-3">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Save</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function FuelExpensesPage() {
  const canCreate = useCan('fuel-expenses', 'create');
  const canViewCost = useCan('vehicles', 'view-cost-summary');
  const viewOnly = useIsViewOnly('fuel-expenses');
  const { fuelLogs, expenses, vehicles, costSummary, loading, selectedVehicle, setSelectedVehicle, addFuel, addExpense } = useFuelExpenses();
  const [tab, setTab] = useState('fuel');
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);

  const vehicleOptions = (register) => (
    <Select label="Vehicle" {...register('vehicleId')}>
      <option value="">Select vehicle</option>
      {vehicles.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
    </Select>
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <h2 className={`text-2xl font-bold ${text.primary}`}>Fuel & Expenses</h2>
        {viewOnly && <ViewOnlyBadge />}
      </div>

      {canViewCost && (
        <CostSummaryWidget vehicles={vehicles} selectedVehicle={selectedVehicle} onSelect={setSelectedVehicle} summary={costSummary} />
      )}

      <Tabs tabs={[{ id: 'fuel', label: 'Fuel Logs' }, { id: 'expenses', label: 'Expenses' }]} active={tab} onChange={setTab} />

      <div className="mt-4 flex justify-end">
        {canCreate && (
          <Button onClick={() => setModal(tab)}>{tab === 'fuel' ? 'Add Fuel Log' : 'Add Expense'}</Button>
        )}
      </div>

      {loading ? <SkeletonTable /> : tab === 'fuel' ? (
        fuelLogs.length === 0 ? <EmptyState icon={Fuel} title="No fuel logs" message="Add fuel entries to track costs." /> : (
          <Table columns={[{ key: 'vehicle', label: 'Vehicle' }, { key: 'liters', label: 'Liters' }, { key: 'cost', label: 'Cost' }, { key: 'date', label: 'Date' }]}>
            {fuelLogs.map((f) => (
              <tr key={f.id}><td className="px-4 py-3">{f.vehicle?.name}</td><td className="px-4 py-3">{f.liters} L</td><td className="px-4 py-3">{formatCurrency(f.cost)}</td><td className="px-4 py-3">{formatDate(f.date)}</td></tr>
            ))}
          </Table>
        )
      ) : expenses.length === 0 ? <EmptyState icon={Fuel} title="No expenses" message="Add expense entries." /> : (
        <Table columns={[{ key: 'vehicle', label: 'Vehicle' }, { key: 'type', label: 'Type' }, { key: 'amount', label: 'Amount' }, { key: 'date', label: 'Date' }]}>
          {expenses.map((e) => (
            <tr key={e.id}><td className="px-4 py-3">{e.vehicle?.name}</td><td className="px-4 py-3">{e.type}</td><td className="px-4 py-3">{formatCurrency(e.amount)}</td><td className="px-4 py-3">{formatDate(e.date)}</td></tr>
          ))}
        </Table>
      )}

      <EntryModal
        open={modal === 'fuel'}
        onClose={() => setModal(null)}
        title="Add Fuel Log"
        schema={fuelSchema}
        loading={saving}
        onSubmit={async (data) => { setSaving(true); try { await addFuel({ ...data, liters: Number(data.liters), cost: Number(data.cost) }); } finally { setSaving(false); } }}
        fields={(register) => (<>{vehicleOptions(register)}<Input label="Liters" type="number" {...register('liters')} /><Input label="Cost" type="number" {...register('cost')} /><Input label="Date" type="date" {...register('date')} /></>)}
      />
      <EntryModal
        open={modal === 'expenses'}
        onClose={() => setModal(null)}
        title="Add Expense"
        schema={expenseSchema}
        loading={saving}
        onSubmit={async (data) => { setSaving(true); try { await addExpense({ ...data, amount: Number(data.amount) }); } finally { setSaving(false); } }}
        fields={(register) => (<>{vehicleOptions(register)}<Select label="Type" {...register('type')}>{Object.values(EXPENSE_TYPE).map((t) => <option key={t} value={t}>{t}</option>)}</Select><Input label="Amount" type="number" {...register('amount')} /><Input label="Description" {...register('description')} /></>)}
      />
    </div>
  );
}
