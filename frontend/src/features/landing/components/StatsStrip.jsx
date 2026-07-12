import CountUpStat from './CountUpStat.jsx';

const stats = [
  { value: 7, label: 'Real-time KPIs on dashboard' },
  { value: 4, label: 'Role-based dashboards' },
  { textValue: 'Zero', label: 'Spreadsheets required' },
  { value: 6, label: 'Integrated fleet modules' },
];

export default function StatsStrip() {
  return (
    <section className="bg-slate-900 py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
          {stats.map((stat, i) => (
            <CountUpStat key={stat.label} {...stat} delay={i * 100} />
          ))}
        </div>
      </div>
    </section>
  );
}
