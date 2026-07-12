import { useMemo } from 'react';
import AppCalendar from '../../../components/calendar/AppCalendar.jsx';
import { isMaintenanceDue } from '../../../utils/maintenance.js';
import { CHART_SEMANTIC } from '../../../utils/theme.js';

const EVENT_COLORS = {
  ACTIVE: CHART_SEMANTIC.warning,
  CLOSED: CHART_SEMANTIC.muted,
  DUE: CHART_SEMANTIC.danger,
};

export default function MaintenanceCalendar({ logs = [], vehicles = [], onSelectLog, onSelectDueVehicle }) {
  const events = useMemo(() => {
    const maintenanceEvents = logs.map((log) => ({
      id: log.id,
      title: `${log.vehicle?.registrationNumber || 'Vehicle'} — ${log.type}`,
      start: new Date(log.startDate),
      end: new Date(log.endDate || log.startDate),
      resource: { kind: 'log', log, status: log.status },
    }));

    const dueEvents = vehicles
      .filter((v) => isMaintenanceDue(v) && v.status !== 'RETIRED')
      .map((v) => ({
        id: `due-${v.id}`,
        title: `${v.registrationNumber} — Due for service`,
        start: new Date(),
        end: new Date(),
        resource: { kind: 'due', vehicle: v, status: 'DUE' },
      }));

    return [...maintenanceEvents, ...dueEvents];
  }, [logs, vehicles]);

  const handleSelect = (event) => {
    if (event.resource?.kind === 'log') onSelectLog?.(event.resource.log);
    else if (event.resource?.kind === 'due') onSelectDueVehicle?.(event.resource.vehicle);
  };

  const eventPropGetter = (event) => {
    const status = event.resource?.status || 'ACTIVE';
    const backgroundColor = EVENT_COLORS[status] || CHART_SEMANTIC.info;
    return { style: { backgroundColor, color: '#fff', border: 'none' } };
  };

  return <AppCalendar events={events} onSelectEvent={handleSelect} eventPropGetter={eventPropGetter} />;
}
