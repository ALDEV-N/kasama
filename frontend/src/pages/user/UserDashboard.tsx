import { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import { useAuth } from "../../state/auth";
import { Loading } from "../../components/Loading";
import type { DeliveryRequest } from "../../types";

export function UserDashboard() {
  const { token } = useAuth();
  const [items, setItems] = useState<DeliveryRequest[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function run() {
      try {
        const data = await api.myRequests(token!);
        if (mounted) setItems(data.requests);
      } catch (e: any) {
        if (mounted) setError(e?.message || "Failed to load");
      }
    }
    run();
    return () => {
      mounted = false;
    };
  }, [token]);

  const stats = useMemo(() => {
    const list = items || [];
    return {
      total: list.length,
      pending: list.filter((r) => r.status === "PENDING").length,
      suspicious: list.filter((r) => r.isSuspicious).length,
      completed: list.filter((r) => r.status === "COMPLETED").length
    };
  }, [items]);

  if (error)
    return (
      <div className="card border border-brand-200 bg-brand-50 text-brand-800 whitespace-pre-line">{error}</div>
    );
  if (!items) return <Loading label="Loading dashboard..." />;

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
        <div className="text-sm font-semibold">How risk scoring works</div>
        <p className="mt-2 text-sm text-slate-700">
          Each request is scored based on value, contacts, keywords, duplicates, vague addresses, and unusual submission volume.
          If the risk score is high or multiple warning signs appear, the request is flagged for admin review.
        </p>
      </div>
    </div>
  );
}

