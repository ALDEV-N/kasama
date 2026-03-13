import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { useAuth } from "../../state/auth";
import { Loading } from "../../components/Loading";

export function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState<{ total: number; pending: number; suspicious: number; completed: number } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function run() {
      try {
        const data = await api.adminStats(token!);
        if (mounted) setStats(data.stats);
      } catch (e: any) {
        if (mounted) setError(e?.message || "Failed to load");
      }
    }
    run();
    return () => {
      mounted = false;
    };
  }, [token]);

  if (error)
    return (
      <div className="card border border-brand-200 bg-brand-50 text-brand-800 whitespace-pre-line">{error}</div>
    );
  if (!stats) return <Loading label="Loading admin stats..." />;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: "Total Requests", value: stats.total },
          { label: "Pending", value: stats.pending },
          { label: "Suspicious Flagged", value: stats.suspicious },
          { label: "Completed", value: stats.completed }
        ].map((s) => (
          <div key={s.label} className="card">
            <div className="text-xs text-slate-600">{s.label}</div>
            <div className="mt-2 text-2xl font-semibold">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="text-sm font-semibold">Review workflow</div>
        <ol className="mt-3 list-decimal pl-5 text-sm text-slate-700 space-y-1">
          <li>Check the “Suspicious Requests” list and open flagged items.</li>
          <li>Review reasons, contacts, and addresses.</li>
          <li>Move status to UNDER REVIEW → APPROVED/REJECTED → IN PROCESS → COMPLETED.</li>
        </ol>
      </div>
    </div>
  );
}

