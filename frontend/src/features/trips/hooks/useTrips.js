import { useState, useCallback } from 'react';
import { getTrips, createTrip, updateTrip, dispatchTrip, completeTrip, cancelTrip } from '../../../api/trips.js';
import { getAvailableVehicles } from '../../../api/vehicles.js';
import { getAvailableDrivers } from '../../../api/drivers.js';
import { getErrorMessage } from '../../../api/client.js';
import { useTableControls } from '../../../hooks/useTableControls.js';
import toast from 'react-hot-toast';

export function useTrips() {
  const [availableVehicles, setAvailableVehicles] = useState([]);
  const [availableDrivers, setAvailableDrivers] = useState([]);

  const {
    items: trips,
    loading,
    refetching,
    filters,
    setFilters,
    sortBy,
    sortOrder,
    toggleSort,
    refetch: fetchTrips,
    setItems: setTrips,
  } = useTableControls({
    fetchFn: getTrips,
    resultKey: 'trips',
    initialFilters: { status: '', search: '' },
  });

  const fetchAvailable = useCallback(async () => {
    try {
      const [vehicles, drivers] = await Promise.all([getAvailableVehicles(), getAvailableDrivers()]);
      setAvailableVehicles(vehicles);
      setAvailableDrivers(drivers);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }, []);

  const addTrip = async (data) => {
    const trip = await createTrip(data);
    toast.success('Trip created');
    fetchTrips();
    return trip;
  };

  const editTrip = async (id, data) => {
    const trip = await updateTrip(id, data);
    toast.success('Trip updated');
    fetchTrips();
    return trip;
  };

  const dispatch = async (id) => {
    await dispatchTrip(id);
    toast.success('Trip dispatched');
    fetchTrips();
  };

  const complete = async (id, data) => {
    await completeTrip(id, data);
    toast.success('Trip completed');
    fetchTrips();
  };

  const cancel = async (id) => {
    await cancelTrip(id);
    toast.success('Trip cancelled');
    fetchTrips();
  };

  return {
    trips, loading, refetching, filters, setFilters, sortBy, sortOrder, toggleSort,
    availableVehicles, availableDrivers,
    fetchAvailable, addTrip, editTrip, dispatch, complete, cancel, refetch: fetchTrips, setTrips,
  };
}
