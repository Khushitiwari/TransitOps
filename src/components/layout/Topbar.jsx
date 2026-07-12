export default function Topbar() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
      <div>
        <p className="text-caption text-slate-500">Welcome back</p>
        <p className="text-sm font-medium text-slate-800">Fleet Manager</p>
      </div>
      <div className="h-8 w-8 rounded-full bg-primary/20" />
    </header>
  );
}
