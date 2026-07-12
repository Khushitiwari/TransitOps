import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Modal from '../../../components/ui/Modal.jsx';
import Input from '../../../components/ui/Input.jsx';
import Button from '../../../components/ui/Button.jsx';
import { getErrorMessage } from '../../../api/client.js';
import toast from 'react-hot-toast';
import { text } from '../../../utils/theme.js';

const schema = z.object({
  finalOdometer: z.coerce.number().min(0),
  fuelConsumed: z.coerce.number().min(0),
});

export default function CompleteTripModal({ open, onClose, onSubmit, trip, loading }) {
  const { register, handleSubmit, reset } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { finalOdometer: '', fuelConsumed: '' },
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
    <Modal open={open} onClose={onClose} title="Complete Trip" size="sm">
      <p className={`mb-4 text-sm ${text.muted}`}>
        {trip?.source} → {trip?.destination}
        {trip?.vehicle?.odometer != null && (
          <span className="block mt-1">Current odometer: {trip.vehicle.odometer} km</span>
        )}
      </p>
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <Input label="Final Odometer (km)" type="number" {...register('finalOdometer')} />
        <Input label="Fuel Consumed (liters)" type="number" {...register('fuelConsumed')} />
        <div className="flex justify-end gap-3">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Complete</Button>
        </div>
      </form>
    </Modal>
  );
}
