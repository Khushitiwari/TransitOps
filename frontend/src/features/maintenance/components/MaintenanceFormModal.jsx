import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Modal from '../../../components/ui/Modal.jsx';
import Input from '../../../components/ui/Input.jsx';
import Select from '../../../components/ui/Select.jsx';
import Button from '../../../components/ui/Button.jsx';
import { VEHICLE_STATUS } from '../../../utils/constants.js';
import { getErrorMessage } from '../../../api/client.js';
import toast from 'react-hot-toast';

const schema = z.object({
  vehicleId: z.string().min(1, 'Select a vehicle'),
  type: z.string().min(1),
  description: z.string().min(1),
  cost: z.coerce.number().min(0),
});

export default function MaintenanceFormModal({ open, onClose, onSubmit, vehicles, loading, initialVehicleId = '' }) {
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { vehicleId: '', type: 'Scheduled Service', description: '', cost: 0 },
  });

  useEffect(() => {
    if (open && initialVehicleId) {
      setValue('vehicleId', initialVehicleId);
      setValue('description', 'Vehicle due for scheduled service');
    }
    if (!open) reset();
  }, [open, initialVehicleId, setValue, reset]);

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
    <Modal open={open} onClose={onClose} title="New Maintenance Record" size="lg">
      <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
        This will mark the selected vehicle as <strong>In Shop</strong>.
      </p>
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <Select label="Vehicle" error={errors.vehicleId?.message} {...register('vehicleId')}>
          <option value="">Select vehicle</option>
          {vehicles.map((v) => (
            <option key={v.id} value={v.id} disabled={v.status === VEHICLE_STATUS.ON_TRIP}>
              {v.name} ({v.registrationNumber}) {v.status === VEHICLE_STATUS.ON_TRIP ? '— On Trip (unavailable)' : ''}
            </option>
          ))}
        </Select>
        <Input label="Type" placeholder="Oil Change, Engine Overhaul..." error={errors.type?.message} {...register('type')} />
        <Input label="Description" error={errors.description?.message} {...register('description')} />
        <Input label="Cost" type="number" error={errors.cost?.message} {...register('cost')} />
        <div className="flex justify-end gap-3">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading} disabled={loading}>Create</Button>
        </div>
      </form>
    </Modal>
  );
}
