import { useCallback } from 'react';
import { getAuditLogs } from '../../../api/audit-logs.js';
import { useTableControls } from '../../../hooks/useTableControls.js';

export function useActivityLog() {
  const fetchFn = useCallback((params) => getAuditLogs(params), []);

  return useTableControls({
    fetchFn,
    resultKey: 'logs',
    initialFilters: { entityType: '', userId: '', search: '' },
    debounceMs: 350,
  });
}
