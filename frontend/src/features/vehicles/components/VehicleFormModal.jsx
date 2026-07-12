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
  registrationNumber: z.string().min(3, 'Registration number required'),
  name: z.string().min(1, 'Name required'),
  type: z.string().min(1, 'Type required'),
  maxLoadCapacity: z.coerce.number().positive('Must be positive'),
  odometer: z.coerce.number().min(0).optional(),
  acquisitionCost: z.coerce.number().min(0, 'Must be positive'),
  status: z.string().optional(),
  region: z.string().min(1, 'Region required'),
});

export default function VehicleFormModal({ open, onClose, onSubmit, vehicle, loading }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    values: vehicle || {
      registrationNumber: '', name: '', type: 'Heavy Truck', maxLoadCapacity: 5000,
      odometer: 0, acquisitionCost: 0, status: 'AVAILABLE', region: 'West',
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

  return (
    <Modal open={open} onClose={onClose} title={vehicle ? 'Edit Vehicle' : 'Add Vehicle'} size="lg">
      <form onSubmit={handleSubmit(submit)} className="grid gap-4 sm:grid-cols-2">
        <Input label="Registration Number" error={errors.registrationNumber?.message} {...register('registrationNumber')} />
        <Input label="Name / Model" error={errors.name?.message} {...register('name')} />
        <Select label="Type" error={errors.type?.message} {...register('type')}>
          <option value="Heavy Truck">Heavy Truck</option>
          <option value="Medium Truck">Medium Truck</option>
          <option value="Light Van">Light Van</option>
        </Select>
        <Input label="Max Load (kg)" type="number" error={errors.maxLoadCapacity?.message} {...register('maxLoadCapacity')} />
        <Input label="Odometer (km)" type="number" error={errors.odometer?.message} {...register('odometer')} />
        <Input label="Acquisition Cost" type="number" error={errors.acquisitionCost?.message} {...register('acquisitionCost')} />
        <Select label="Status" {...register('status')}>
          {Object.values(VEHICLE_STATUS).map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </Select>
        <Select label="Region" error={errors.region?.message} {...register('region')}>
          {['West', 'North', 'South', 'East'].map((r) => <option key={r} value={r}>{r}</option>)}
        </Select>
        <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>{vehicle ? 'Update' : 'Create'}</Button>
        </div>
      </form>
    </Modal>
  );
}
