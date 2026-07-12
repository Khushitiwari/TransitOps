import { useCallback } from 'react';
import toast from 'react-hot-toast';
import { getVehicles, createVehicle, updateVehicle, deleteVehicle } from '../../../api/vehicles.js';
import { getErrorMessage } from '../../../api/client.js';
import { useTableControls } from '../../../hooks/useTableControls.js';

export function useVehicles() {
  const {
    items: vehicles,
    loading,
    refetching,
    filters,
    setFilters,
    sortBy,
    sortOrder,
    toggleSort,
    refetch,
  } = useTableControls({
    fetchFn: getVehicles,
    resultKey: 'vehicles',
    initialFilters: { status: '', type: '', region: '', search: '' },
  });

  const addVehicle = async (formData) => {
    try {
      const vehicle = await createVehicle(formData);
      toast.success('Vehicle added');
      refetch();
      return vehicle;
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    }
  };

  const editVehicle = async (id, formData) => {
    try {
      const vehicle = await updateVehicle(id, formData);
      toast.success('Vehicle updated');
      refetch();
      return vehicle;
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    }
  };

  const removeVehicle = async (id) => {
    try {
      await deleteVehicle(id);
      toast.success('Vehicle deleted');
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    }
  };

  return {
    vehicles, loading, refetching, filters, setFilters, sortBy, sortOrder, toggleSort,
    addVehicle, editVehicle, removeVehicle, refetch,
  };
}
