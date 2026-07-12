import { motion } from 'framer-motion';
import Table from '../../../components/ui/Table.jsx';
import StatusBadge from '../../../components/ui/StatusBadge.jsx';
import { formatDate } from '../../../utils/format.js';
import { text, table } from '../../../utils/theme.js';

const columns = [
  { key: 'route', label: 'Route', sortKey: 'source', sortable: true },
  { key: 'destination', label: 'Destination', sortKey: 'destination', sortable: true },
  { key: 'vehicle', label: 'Vehicle' },
  { key: 'driver', label: 'Driver' },
  { key: 'distance', label: 'Distance', sortKey: 'plannedDistance', sortable: true },
  { key: 'status', label: 'Status', sortKey: 'status', sortable: true },
  { key: 'created', label: 'Created', sortKey: 'createdAt', sortable: true },
];

export default function TripTable({ trips, sortBy, sortOrder, onSort, refetching, onViewDetail }) {
  return (
    <Table columns={columns} sortBy={sortBy} sortOrder={sortOrder} onSort={onSort} loading={refetching}>
      {trips.map((trip, i) => (
        <motion.tr
          key={trip.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.03 }}
          className={`${table.row} cursor-pointer`}
          onClick={() => onViewDetail?.(trip)}
        >
          <td className={`px-4 py-3 font-medium ${text.primary}`}>{trip.source}</td>
          <td className={`px-4 py-3 ${text.secondary}`}>{trip.destination}</td>
          <td className={`px-4 py-3 ${text.muted}`}>{trip.vehicle?.registrationNumber || trip.vehicle?.name}</td>
          <td className={`px-4 py-3 ${text.secondary}`}>{trip.driver?.name}</td>
          <td className={`px-4 py-3 ${text.secondary}`}>{trip.plannedDistance} km</td>
          <td className="px-4 py-3"><StatusBadge status={trip.status} /></td>
          <td className={`px-4 py-3 ${text.muted}`}>{formatDate(trip.createdAt)}</td>
        </motion.tr>
      ))}
    </Table>
  );
}
