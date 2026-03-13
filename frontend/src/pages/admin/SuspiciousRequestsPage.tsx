import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { useAuth } from "../../state/auth";
import { Loading } from "../../components/Loading";
import { EmptyState } from "../../components/EmptyState";
import { StatusBadge } from "../../components/StatusBadge";

export function SuspiciousRequestsPage() {
  const { token } = useAuth();
  const [items, setItems] = useState<any[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setError(null);
    const data = await api.adminRequests(token!, { suspicious: "true" });
    setItems(data.requests);
  }

  useEffect(() => {
    load().catch((e: any) => setError(e?.message || "Failed to load"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error)
    return (
      <div className="card border border-brand-200 bg-brand-50 text-brand-800 whitespace-pre-line">{error}</div>
    );
  if (!items) return <Loading label="Loading suspicious requests..." />;

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="text-lg font-semibold">Suspicious Requests</div>
        <div className="text-sm text-slate-600">
          These requests were flagged by the rule-based risk engine. Review reasons and update status as needed.
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState title="No suspicious requests right now" subtitle="When risk indicators appear, they will show here." />
      ) : (
        <div className="space-y-4">
          {items.map((r) => (
            <div key={r.id} className="card border border-brand-200 bg-brand-50/50">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold">
                    Request #{r.id} <span className="text-slate-600 font-normal">by {r.user?.fullName}</span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <StatusBadge status={r.status} />
                    <span className="badge bg-brand-50 text-brand-800 border border-brand-200">
                      Risk {r.riskScore}/100
                    </span>
                  </div>
                </div>
                <div className="text-xs text-slate-600">
                  Created {new Date(r.createdAt).toLocaleString()}
                </div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2 text-sm text-slate-700">
                <div>
                  <div className="text-xs text-slate-500">Pickup</div>
                  <div className="mt-1">{r.pickupAddress}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Dropoff</div>
                  <div className="mt-1">{r.dropoffAddress}</div>
                </div>
              </div>

              <div className="mt-4">
                <div className="text-sm font-semibold text-brand-800">Suspicious reasons</div>
                <ul className="mt-2 list-disc pl-5 text-sm text-brand-700 space-y-1">
                  {(r.suspiciousLogs || []).map((l: any) => (
                    <li key={l.id}>{l.reason}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

