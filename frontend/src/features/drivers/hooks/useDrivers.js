import toast from 'react-hot-toast';
import { getDrivers, createDriver, updateDriver, updateDriverStatus, deleteDriver } from '../../../api/drivers.js';
import { getErrorMessage } from '../../../api/client.js';
import { useTableControls } from '../../../hooks/useTableControls.js';

export function useDrivers() {
  const {
    items: drivers,
    loading,
    refetching,
    filters,
    setFilters,
    sortBy,
    sortOrder,
    toggleSort,
    refetch,
  } = useTableControls({
    fetchFn: getDrivers,
    resultKey: 'drivers',
    initialFilters: { status: '', search: '', compliance: '' },
  });

  const addDriver = async (data) => {
    try {
      await createDriver(data);
      toast.success('Driver added');
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    }
  };

  const editDriver = async (id, data) => {
    try {
      await updateDriver(id, data);
      toast.success('Driver updated');
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    }
  };

  const changeStatus = async (id, data) => {
    try {
      await updateDriverStatus(id, data);
      toast.success('Driver status updated');
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    }
  };

  const updateSafetyScore = async (id, data) => {
    try {
      await updateDriverStatus(id, data);
      toast.success('Safety score updated');
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    }
  };

  const removeDriver = async (id) => {
    try {
      await deleteDriver(id);
      toast.success('Driver deleted');
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    }
  };

  return {
    drivers, loading, refetching, filters, setFilters, sortBy, sortOrder, toggleSort,
    addDriver, editDriver, changeStatus, updateSafetyScore, removeDriver, refetch,
  };
}
