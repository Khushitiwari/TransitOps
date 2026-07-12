import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Modal from '../../../components/ui/Modal.jsx';
import Input from '../../../components/ui/Input.jsx';
import Select from '../../../components/ui/Select.jsx';
import Button from '../../../components/ui/Button.jsx';
import { DRIVER_STATUS } from '../../../utils/constants.js';
import { getErrorMessage } from '../../../api/client.js';
import toast from 'react-hot-toast';

const schema = z.object({
  name: z.string().min(1),
  licenseNumber: z.string().min(1),
  licenseCategory: z.string().min(1),
  licenseExpiryDate: z.string().min(1),
  contactNumber: z.string().min(1),
  safetyScore: z.coerce.number().min(0).max(100).optional(),
  status: z.string().optional(),
});

export default function DriverFormModal({ open, onClose, onSubmit, driver, loading }) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    values: driver ? {
      ...driver,
      licenseExpiryDate: driver.licenseExpiryDate?.slice(0, 10),
    } : {
      name: '', licenseNumber: '', licenseCategory: 'HMV',
      licenseExpiryDate: '', contactNumber: '', safetyScore: 100, status: 'AVAILABLE',
    },
  });

  const submit = async (data) => {
    try {
      await onSubmit(data);
      reset();
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const isSaving = loading || isSubmitting;

  return (
    <Modal open={open} onClose={onClose} title={driver ? 'Edit Driver' : 'Add Driver'} size="lg">
      <form onSubmit={handleSubmit(submit)} className="grid gap-4 sm:grid-cols-2">
        <Input label="Name" error={errors.name?.message} {...register('name')} />
        <Input label="License Number" error={errors.licenseNumber?.message} {...register('licenseNumber')} />
        <Select label="Category" {...register('licenseCategory')}>
          <option value="HMV">HMV</option>
          <option value="LMV">LMV</option>
        </Select>
        <Input label="License Expiry" type="date" error={errors.licenseExpiryDate?.message} {...register('licenseExpiryDate')} />
        <Input label="Contact" error={errors.contactNumber?.message} {...register('contactNumber')} />
        <Input label="Safety Score" type="number" min={0} max={100} {...register('safetyScore')} />
        <Select label="Status" {...register('status')}>
          {Object.values(DRIVER_STATUS).map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </Select>
        <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={isSaving} disabled={isSaving}>{driver ? 'Update' : 'Create'}</Button>
        </div>
      </form>
    </Modal>
  );
}

const statusSchema = z.object({
  status: z.string().min(1),
});

export function DriverStatusModal({ open, onClose, onSubmit, driver, loading }) {
  const { register, handleSubmit } = useForm({
    resolver: zodResolver(statusSchema),
    values: { status: driver?.status || 'AVAILABLE' },
  });

  return (
    <Modal open={open} onClose={onClose} title="Update Driver Status" size="sm">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Select label="Status" {...register('status')}>
          {Object.values(DRIVER_STATUS).map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </Select>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Update</Button>
        </div>
      </form>
    </Modal>
  );
}

const safetySchema = z.object({
  safetyScore: z.coerce.number().int().min(0).max(100),
});

export function SafetyScoreModal({ open, onClose, onSubmit, driver, loading }) {
  const { register, handleSubmit, watch, setValue } = useForm({
    resolver: zodResolver(safetySchema),
    values: { safetyScore: driver?.safetyScore ?? 100 },
  });

  const score = watch('safetyScore');

  return (
    <Modal open={open} onClose={onClose} title={`Safety Score — ${driver?.name || ''}`} size="sm">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Safety Score</label>
            <span className="text-lg font-bold tabular-nums text-emerald-600 dark:text-emerald-400">{Number(score) || 0}</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            className="w-full accent-emerald-600"
            {...register('safetyScore')}
            onChange={(e) => setValue('safetyScore', Number(e.target.value), { shouldValidate: true })}
          />
          <div className="mt-1 flex justify-between text-xs text-slate-500">
            <span>0 — High risk</span>
            <span>100 — Excellent</span>
          </div>
        </div>
        <Input
          label="Exact value (0–100)"
          type="number"
          min={0}
          max={100}
          {...register('safetyScore')}
        />
        <div className="flex justify-end gap-3">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Save Score</Button>
        </div>
      </form>
    </Modal>
  );
}
