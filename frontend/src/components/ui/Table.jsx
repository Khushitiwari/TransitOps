import { ChevronUp, ChevronDown, ChevronsUpDown, Loader2 } from 'lucide-react';
import { table, text } from '../../utils/theme.js';

export default function Table({ columns, children, sortBy, sortOrder, onSort, loading = false }) {
  return (
    <div className={`relative ${table.wrap}`}>
      {loading && (
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-center gap-2 rounded-t-xl bg-white/70 py-2 text-xs text-emerald-700 dark:bg-slate-900/70 dark:text-emerald-400">
          <Loader2 size={14} className="animate-spin" />
          Updating…
        </div>
      )}
      <table className={`w-full text-left text-sm ${loading ? 'opacity-60' : ''}`}>
        <thead>
          <tr className={table.head}>
            {columns.map((col) => {
              const sortable = col.sortable && onSort;
              const active = sortable && sortBy === col.sortKey;

              return (
                <th key={col.key || col} className={table.headCell}>
                  {sortable ? (
                    <button
                      type="button"
                      onClick={() => onSort(col.sortKey)}
                      disabled={loading}
                      className={`inline-flex items-center gap-1 hover:text-emerald-600 disabled:opacity-50 dark:hover:text-emerald-400 ${text.secondary}`}
                    >
                      {col.label || col}
                      {active ? (
                        sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />
                      ) : (
                        <ChevronsUpDown size={14} className="opacity-40" />
                      )}
                    </button>
                  ) : (
                    col.label || col
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className={table.divider}>{children}</tbody>
      </table>
    </div>
  );
}
