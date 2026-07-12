import Input from '../../../components/ui/Input.jsx';
import Select from '../../../components/ui/Select.jsx';
import { TRIP_STATUS } from '../../../utils/constants.js';

export default function TripFilters({ filters, onChange }) {
  return (
    <div className="mb-4 flex flex-wrap gap-3">
      <Input
        placeholder="Search route (source/destination)..."
        value={filters.search}
        onChange={(e) => onChange({ ...filters, search: e.target.value })}
        className="w-64"
      />
      <Select value={filters.status} onChange={(e) => onChange({ ...filters, status: e.target.value })} className="w-40">
        <option value="">All Statuses</option>
        {Object.values(TRIP_STATUS).map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
      </Select>
    </div>
  );
}
