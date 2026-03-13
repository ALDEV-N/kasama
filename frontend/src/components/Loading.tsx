export function Loading({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="card">
      <div className="flex items-center gap-3">
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600" />
        <div className="text-sm text-slate-700">{label}</div>
      </div>
    </div>
  );
}

