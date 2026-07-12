import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AppCalendar from '../../../components/calendar/AppCalendar.jsx';
import { ROUTES } from '../../../utils/constants.js';
import { isExpired, isExpiringSoon } from '../../../utils/format.js';
import { CHART_SEMANTIC } from '../../../utils/theme.js';
import { text, bg, border } from '../../../utils/theme.js';

export default function ComplianceCalendar({ drivers = [] }) {
  const [popover, setPopover] = useState(null);

  const events = useMemo(() => {
    const byDate = {};
    drivers.forEach((driver) => {
      const key = new Date(driver.licenseExpiryDate).toISOString().slice(0, 10);
      if (!byDate[key]) byDate[key] = [];
      byDate[key].push(driver);
    });

    return Object.entries(byDate).map(([date, dayDrivers]) => ({
      id: date,
      title: `${dayDrivers.length} expiry${dayDrivers.length > 1 ? 'ies' : ''}`,
      start: new Date(date),
      end: new Date(date),
      resource: { drivers: dayDrivers, date },
    }));
  }, [drivers]);

  const eventPropGetter = (event) => {
    const driver = event.resource?.drivers?.[0];
    let color = CHART_SEMANTIC.success;
    if (driver?.status === 'SUSPENDED') color = CHART_SEMANTIC.muted;
    else if (isExpired(driver?.licenseExpiryDate)) color = CHART_SEMANTIC.danger;
    else if (isExpiringSoon(driver?.licenseExpiryDate)) color = CHART_SEMANTIC.warning;
    return { style: { backgroundColor: color, color: '#fff', border: 'none' } };
  };

  const handleSelect = (event) => {
    setPopover({ date: event.resource.date, drivers: event.resource.drivers });
  };

  return (
    <div className="relative">
      <AppCalendar events={events} onSelectEvent={handleSelect} eventPropGetter={eventPropGetter} />
      {popover && (
        <div className={`absolute right-0 top-0 z-50 w-72 rounded-xl border p-4 shadow-lg ${border.default} ${bg.surface}`}>
          <div className="mb-2 flex items-center justify-between">
            <h4 className={`text-sm font-semibold ${text.primary}`}>Expiring on {popover.date}</h4>
            <button type="button" className={text.muted} onClick={() => setPopover(null)}>✕</button>
          </div>
          <ul className="space-y-2">
            {popover.drivers.map((d) => (
              <li key={d.id}>
                <Link
                  to={`${ROUTES.DRIVERS}?highlight=${d.id}`}
                  className={`block rounded-lg px-2 py-1.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-800 ${text.primary}`}
                  onClick={() => setPopover(null)}
                >
                  {d.name} — {d.licenseNumber}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
