import { useState, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Fuel } from 'lucide-react';
import Modal from '../../../components/ui/Modal.jsx';
import Input from '../../../components/ui/Input.jsx';
import Select from '../../../components/ui/Select.jsx';
import Button from '../../../components/ui/Button.jsx';
import { formatDate, formatCurrency } from '../../../utils/format.js';
import { getErrorMessage } from '../../../api/client.js';
import { estimateTripCost } from '../../../api/trips.js';
import { useDebounce } from '../../../hooks/useDebounce.js';
import toast from 'react-hot-toast';

// Geocoding runs server-side on submit (Nominatim). Map coords appear after save + refetch.
const schema = z.object({
  source: z.string().min(1, 'Source required'),
  destination: z.string().min(1, 'Destination required'),
  cargoWeight: z.coerce.number().positive('Must be positive'),
  plannedDistance: z.coerce.number().positive('Must be positive'),
  vehicleId: z.string().min(1, 'Select a vehicle'),
  driverId: z.string().min(1, 'Select a driver'),
});

export default function NewTripModal({ open, onClose, onSubmit, vehicles, drivers, loading, onOpen, trip }) {
  const isEdit = Boolean(trip);

  const { register, handleSubmit, control, reset, setError, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { source: '', destination: '', cargoWeight: '', plannedDistance: '', vehicleId: '', driverId: '' },
  });

  const vehicleId = useWatch({ control, name: 'vehicleId' });
  const cargoWeight = useWatch({ control, name: 'cargoWeight' });
  const plannedDistance = useWatch({ control, name: 'plannedDistance' });
  const selectedVehicle = vehicles.find((v) => v.id === vehicleId);
  const overCapacity = selectedVehicle && cargoWeight && Number(cargoWeight) > selectedVehicle.maxLoadCapacity;

  const debouncedVehicleId = useDebounce(vehicleId, 350);
  const debouncedDistance = useDebounce(plannedDistance, 350);
  const [costEstimate, setCostEstimate] = useState(null);
  const [estimating, setEstimating] = useState(false);
  const [estimateError, setEstimateError] = useState(false);

  const distanceValue = Number(plannedDistance);
  const readyForEstimate = Boolean(vehicleId && distanceValue > 0);

  useEffect(() => {
    if (open && onOpen) onOpen();
    if (!open) {
      reset();
      setCostEstimate(null);
      setEstimateError(false);
      return;
    }
    if (trip) {
      reset({
        source: trip.source || '',
        destination: trip.destination || '',
        cargoWeight: trip.cargoWeight ?? '',
        plannedDistance: trip.plannedDistance ?? '',
        vehicleId: trip.vehicleId || trip.vehicle?.id || '',
        driverId: trip.driverId || trip.driver?.id || '',
      });
    } else {
      reset({ source: '', destination: '', cargoWeight: '', plannedDistance: '', vehicleId: '', driverId: '' });
    }
  }, [open, onOpen, reset, trip]);

  useEffect(() => {
    const distance = Number(debouncedDistance);
    if (!debouncedVehicleId || !distance || distance <= 0) {
      setCostEstimate(null);
      setEstimateError(false);
      setEstimating(false);
      return;
    }

    let cancelled = false;
    setEstimating(true);
    setEstimateError(false);

    estimateTripCost({ vehicleId: debouncedVehicleId, plannedDistance: distance })
      .then((result) => {
        if (!cancelled) {
          setCostEstimate(result);
          setEstimateError(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCostEstimate(null);
          setEstimateError(true);
        }
      })
      .finally(() => {
        if (!cancelled) setEstimating(false);
      });

    return () => { cancelled = true; };
  }, [debouncedVehicleId, debouncedDistance]);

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
    <Modal open={open} onClose={onClose} title={isEdit ? 'Edit Trip' : 'New Trip'} size="lg">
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

        {readyForEstimate && (
          <div className="sm:col-span-2 flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 dark:border-emerald-800 dark:bg-emerald-950/40">
            <Fuel size={18} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div className="min-w-0 flex-1 text-sm">
              <span className="text-slate-600 dark:text-slate-300">Estimated cost: </span>
              {estimating ? (
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">Calculating…</span>
              ) : estimateError ? (
                <span className="text-amber-700 dark:text-amber-400">Unable to estimate — try again</span>
              ) : (
                <>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    {formatCurrency(costEstimate?.estimatedCost ?? 0)}
                  </span>
                  {costEstimate?.source === 'fleet' && (
                    <span className="ml-1 text-xs text-slate-500 dark:text-slate-400">(fleet average)</span>
                  )}
                  {costEstimate?.source === 'vehicle' && (
                    <span className="ml-1 text-xs text-slate-500 dark:text-slate-400">(based on vehicle history)</span>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        <Select label="Driver" error={errors.driverId?.message} {...register('driverId')} className="sm:col-span-2">
          <option value="">Select available driver</option>
          {drivers.map((d) => (
            <option key={d.id} value={d.id}>{d.name} — License expires {formatDate(d.licenseExpiryDate)}</option>
          ))}
        </Select>

        {overCapacity && (
          <p className="sm:col-span-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
            Cargo weight exceeds vehicle capacity. Reduce weight or select a larger vehicle.
          </p>
        )}

        <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading} disabled={overCapacity || loading}>
            {isEdit ? 'Save Changes' : 'Create Trip'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
