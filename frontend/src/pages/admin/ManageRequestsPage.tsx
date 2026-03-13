import { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import { useAuth } from "../../state/auth";
import { Loading } from "../../components/Loading";
import { EmptyState } from "../../components/EmptyState";
import { StatusBadge } from "../../components/StatusBadge";

const statuses = ["", "PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED", "IN_PROCESS", "COMPLETED"] as const;

export function ManageRequestsPage() {
  const { token } = useAuth();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("");
  const [items, setItems] = useState<any[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filters = useMemo(() => ({ q, status }), [q, status]);

  async function load() {
    setError(null);
    const data = await api.adminRequests(token!, filters);
    setItems(data.requests);
  }

  useEffect(() => {
    load().catch((e: any) => setError(e?.message || "Failed to load"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.q, filters.status]);

  async function updateStatus(id: number, newStatus: string) {
    await api.adminUpdateStatus(token!, id, newStatus);
    await load();
  }

  async function deleteRequest(id: number) {
    if (!confirm("Delete this request permanently?")) return;
    await api.adminDeleteRequest(token!, id);
    await load();
  }

  if (error)
    return (
      <div className="card border border-brand-200 bg-brand-50 text-brand-800 whitespace-pre-line">{error}</div>
    );
  if (!items) return <Loading label="Loading requests..." />;

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="text-lg font-semibold">Manage Requests</div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <input className="input" placeholder="Search sender/receiver/address/description..." value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s ? s.replaceAll("_", " ") : "All statuses"}
              </option>
            ))}
          </select>
          <button className="btn-ghost" onClick={() => { setQ(""); setStatus(""); }}>
            Clear filters
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState title="No matching requests" subtitle="Try changing the search or status filter." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-slate-500">
              <tr>
                <th className="py-2">ID</th>
                <th className="py-2">Customer</th>
                <th className="py-2">Route</th>
                <th className="py-2">Status</th>
                <th className="py-2">Risk</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {items.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50 align-top">
                  <td className="py-3 pr-3 font-medium">#{r.id}</td>
                  <td className="py-3 pr-3">
                    <div className="font-medium">{r.user?.fullName}</div>
                    <div className="text-xs text-slate-500">{r.user?.email}</div>
                  </td>
                  <td className="py-3 pr-3">
                    <div className="text-xs text-slate-500">Pickup</div>
                    <div className="line-clamp-2">{r.pickupAddress}</div>
                    <div className="mt-1 text-xs text-slate-500">Dropoff</div>
                    <div className="line-clamp-2">{r.dropoffAddress}</div>
                  </td>
                  <td className="py-3 pr-3">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="py-3 pr-3">
                    <span
                      className={`badge ${
                        r.isSuspicious
                          ? "bg-brand-50 text-brand-800 border border-brand-200"
                          : "bg-slate-100 text-slate-700 border border-slate-200"
                      }`}
                    >
                      {r.riskScore}/100 {r.isSuspicious ? "FLAGGED" : ""}
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-2">
                      <select className="input !w-[190px]" value={r.status} onChange={(e) => updateStatus(r.id, e.target.value)}>
                        {statuses.filter(Boolean).map((s) => (
                          <option key={s} value={s}>
                            {s.replaceAll("_", " ")}
                          </option>
                        ))}
                      </select>
                      <button className="btn-ghost" onClick={() => deleteRequest(r.id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

