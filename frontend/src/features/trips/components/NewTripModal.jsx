import { useState, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Modal from '../../../components/ui/Modal.jsx';
import Input from '../../../components/ui/Input.jsx';
import Select from '../../../components/ui/Select.jsx';
import Button from '../../../components/ui/Button.jsx';
import { formatDate } from '../../../utils/format.js';
import { getErrorMessage } from '../../../api/client.js';
import toast from 'react-hot-toast';

const schema = z.object({
  source: z.string().min(1, 'Source required'),
  destination: z.string().min(1, 'Destination required'),
  cargoWeight: z.coerce.number().positive('Must be positive'),
  plannedDistance: z.coerce.number().positive('Must be positive'),
  vehicleId: z.string().min(1, 'Select a vehicle'),
  driverId: z.string().min(1, 'Select a driver'),
});

export default function NewTripModal({ open, onClose, onSubmit, vehicles, drivers, loading, onOpen }) {
  const { register, handleSubmit, control, reset, setError, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { source: '', destination: '', cargoWeight: '', plannedDistance: '', vehicleId: '', driverId: '' },
  });

  const vehicleId = useWatch({ control, name: 'vehicleId' });
  const cargoWeight = useWatch({ control, name: 'cargoWeight' });
  const selectedVehicle = vehicles.find((v) => v.id === vehicleId);
  const overCapacity = selectedVehicle && cargoWeight && Number(cargoWeight) > selectedVehicle.maxLoadCapacity;

  useEffect(() => {
    if (open && onOpen) onOpen();
    if (!open) reset();
  }, [open, onOpen, reset]);

  const submit = async (data) => {
    if (overCapacity) {
      setError('cargoWeight', { message: `Exceeds max load (${selectedVehicle.maxLoadCapacity} kg)` });
      return;
    }
    try {
      await onSubmit(data);
      reset();
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="New Trip" size="lg">
      <form onSubmit={handleSubmit(submit)} className="grid gap-4 sm:grid-cols-2">
        <Input label="Source" error={errors.source?.message} {...register('source')} />
        <Input label="Destination" error={errors.destination?.message} {...register('destination')} />
        <Input label="Cargo Weight (kg)" type="number" error={errors.cargoWeight?.message || (overCapacity ? `Exceeds max load (${selectedVehicle.maxLoadCapacity} kg)` : undefined)} {...register('cargoWeight')} />
        <Input label="Planned Distance (km)" type="number" error={errors.plannedDistance?.message} {...register('plannedDistance')} />

        <Select label="Vehicle" error={errors.vehicleId?.message} {...register('vehicleId')} className="sm:col-span-2">
          <option value="">Select available vehicle</option>
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>{v.name} ({v.registrationNumber}) — Max {v.maxLoadCapacity} kg</option>
          ))}
        </Select>

        <Select label="Driver" error={errors.driverId?.message} {...register('driverId')} className="sm:col-span-2">
          <option value="">Select available driver</option>
          {drivers.map((d) => (
            <option key={d.id} value={d.id}>{d.name} — License expires {formatDate(d.licenseExpiryDate)}</option>
          ))}
        </Select>

        {overCapacity && (
          <p className="sm:col-span-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            Cargo weight exceeds vehicle capacity. Reduce weight or select a larger vehicle.
          </p>
        )}

        <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading} disabled={overCapacity}>Create Trip</Button>
        </div>
      </form>
    </Modal>
  );
}
