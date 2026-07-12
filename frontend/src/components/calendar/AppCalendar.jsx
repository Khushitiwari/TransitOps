import { useMemo } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useChartTheme } from '../../hooks/useChartTheme.js';
import { text } from '../../utils/theme.js';

const locales = { 'en-US': enUS };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

export default function AppCalendar({ events, onSelectEvent, height = 560, eventPropGetter }) {
  const chart = useChartTheme();

  const components = useMemo(() => ({
    toolbar: ({ label, onNavigate, onView, view }) => (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button type="button" className={`rounded-lg border px-3 py-1 text-sm ${text.secondary} border-slate-200 dark:border-slate-700`} onClick={() => onNavigate('PREV')}>Prev</button>
          <button type="button" className={`rounded-lg border px-3 py-1 text-sm ${text.secondary} border-slate-200 dark:border-slate-700`} onClick={() => onNavigate('TODAY')}>Today</button>
          <button type="button" className={`rounded-lg border px-3 py-1 text-sm ${text.secondary} border-slate-200 dark:border-slate-700`} onClick={() => onNavigate('NEXT')}>Next</button>
        </div>
        <h3 className={`text-sm font-semibold ${text.primary}`}>{label}</h3>
        <button type="button" className={`rounded-lg border px-3 py-1 text-sm ${text.secondary} border-slate-200 dark:border-slate-700`} onClick={() => onView(view === 'month' ? 'month' : 'month')}>Month</button>
      </div>
    ),
  }), []);

  return (
    <div
      className="calendar-theme"
      style={{
        '--cal-text': chart.text,
        '--cal-grid': chart.grid,
        '--cal-bg': chart.tooltipBg,
        '--cal-border': chart.tooltipBorder,
        height,
      }}
    >
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        views={['month']}
        defaultView="month"
        onSelectEvent={onSelectEvent}
        eventPropGetter={eventPropGetter}
        components={components}
        popup
      />
    </div>
  );
}
