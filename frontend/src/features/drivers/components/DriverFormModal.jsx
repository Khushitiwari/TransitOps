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
        <Input label="Safety Score" type="number" {...register('safetyScore')} />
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

export function DriverStatusModal({ open, onClose, onSubmit, driver, loading }) {
  const { register, handleSubmit } = useForm({
    values: { status: driver?.status || 'AVAILABLE', safetyScore: driver?.safetyScore || 100 },
  });

  return (
    <Modal open={open} onClose={onClose} title="Update Driver Status" size="sm">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Select label="Status" {...register('status')}>
          {Object.values(DRIVER_STATUS).map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </Select>
        <Input label="Safety Score" type="number" {...register('safetyScore')} />
        <div className="flex justify-end gap-3">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Update</Button>
        </div>
      </form>
    </Modal>
  );
}
