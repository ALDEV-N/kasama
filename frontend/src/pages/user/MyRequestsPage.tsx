import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import { useAuth } from "../../state/auth";
import { Loading } from "../../components/Loading";
import { EmptyState } from "../../components/EmptyState";
import { StatusBadge } from "../../components/StatusBadge";
import type { DeliveryRequest } from "../../types";

export function MyRequestsPage() {
  const { token } = useAuth();
  const [items, setItems] = useState<DeliveryRequest[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setError(null);
    const data = await api.myRequests(token!);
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
  if (!items) return <Loading label="Loading your requests..." />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-lg font-semibold">My Requests</div>
          <div className="text-sm text-slate-700">View, edit, or delete your pending delivery requests.</div>
        </div>
        <Link to="/app/requests/new" className="btn-primary">
          New Request
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyState title="No requests yet" subtitle="Create your first delivery request to get started." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-slate-600">
              <tr>
                <th className="py-2">ID</th>
                <th className="py-2">Receiver</th>
                <th className="py-2">Delivery Date</th>
                <th className="py-2">Status</th>
                <th className="py-2">Risk</th>
                <th className="py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {items.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="py-3 pr-3 font-medium">#{r.id}</td>
                  <td className="py-3 pr-3">{r.receiverName}</td>
                  <td className="py-3 pr-3">{new Date(r.deliveryDate).toLocaleDateString()}</td>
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
                  <td className="py-3 text-right">
                    <Link to={`/app/requests/${r.id}`} className="text-brand-700 hover:text-brand-800 underline-offset-2 hover:underline">
                      View
                    </Link>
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

