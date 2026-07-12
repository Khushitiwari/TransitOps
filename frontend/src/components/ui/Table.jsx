import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import { table, text } from '../../utils/theme.js';

export default function Table({ columns, children, sortBy, sortOrder, onSort }) {
  return (
    <div className={table.wrap}>
      <table className="w-full text-left text-sm">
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
                      className={`inline-flex items-center gap-1 hover:text-emerald-600 dark:hover:text-emerald-400 ${text.secondary}`}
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
