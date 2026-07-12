import Select from '../../../components/ui/Select.jsx';
import Input from '../../../components/ui/Input.jsx';
import { VEHICLE_STATUS } from '../../../utils/constants.js';

export default function VehicleFilters({ filters, onChange }) {
  return (
    <div className="mb-4 flex flex-wrap gap-3">
      <Input placeholder="Search reg. number..." value={filters.search} onChange={(e) => onChange({ ...filters, search: e.target.value })} className="w-48" />
      <Select value={filters.type} onChange={(e) => onChange({ ...filters, type: e.target.value })} className="w-40">
        <option value="">All Types</option>
        <option value="Heavy Truck">Heavy Truck</option>
        <option value="Medium Truck">Medium Truck</option>
        <option value="Light Van">Light Van</option>
      </Select>
      <Select value={filters.status} onChange={(e) => onChange({ ...filters, status: e.target.value })} className="w-40">
        <option value="">All Statuses</option>
        {Object.values(VEHICLE_STATUS).map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
      </Select>
      <Select value={filters.region} onChange={(e) => onChange({ ...filters, region: e.target.value })} className="w-36">
        <option value="">All Regions</option>
        {['West', 'North', 'South', 'East'].map((r) => <option key={r} value={r}>{r}</option>)}
      </Select>
    </div>
  );
}
