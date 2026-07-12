import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../api/client.js';

export function useTableControls({
  fetchFn,
  resultKey,
  initialFilters = {},
  debounceMs = 300,
}) {
  const [filters, setFilters] = useState(initialFilters);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [debouncedSearch, setDebouncedSearch] = useState(filters.search || '');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(filters.search || ''), debounceMs);
    return () => clearTimeout(timer);
  }, [filters.search, debounceMs]);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        ...filters,
        search: debouncedSearch || undefined,
        sortBy,
        sortOrder,
        limit: 100,
      };
      const result = await fetchFn(params);
      const list = resultKey ? result[resultKey] : result;
      setItems(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [fetchFn, resultKey, filters, debouncedSearch, sortBy, sortOrder]);

  useEffect(() => { fetch(); }, [fetch]);

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const updateFilters = (next) => setFilters(next);

  return {
    items,
    loading,
    filters,
    setFilters: updateFilters,
    sortBy,
    sortOrder,
    toggleSort,
    refetch: fetch,
    setItems,
  };
}
