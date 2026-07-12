import { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../api/client.js';
import { useDebounce } from './useDebounce.js';

export function useTableControls({
  fetchFn,
  resultKey,
  initialFilters = {},
  debounceMs = 350,
}) {
  const [filters, setFilters] = useState(initialFilters);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refetching, setRefetching] = useState(false);
  const debouncedSearch = useDebounce(filters.search || '', debounceMs);
  const hasLoaded = useRef(false);

  const fetch = useCallback(async () => {
    if (hasLoaded.current) setRefetching(true);
    else setLoading(true);

    try {
      const params = {
        ...filters,
        search: debouncedSearch || undefined,
        sortBy,
        sortOrder,
        limit: 100,
      };
      Object.keys(params).forEach((key) => {
        if (params[key] === '') delete params[key];
      });
      const result = await fetchFn(params);
      const list = resultKey ? result[resultKey] : result;
      setItems(Array.isArray(list) ? list : []);
      hasLoaded.current = true;
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefetching(false);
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
    refetching,
    filters,
    setFilters: updateFilters,
    sortBy,
    sortOrder,
    toggleSort,
    refetch: fetch,
    setItems,
  };
}
