import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../../lib/api";
import { useAuth } from "../../state/auth";
import { Loading } from "../../components/Loading";
import { StatusBadge } from "../../components/StatusBadge";
import type { DeliveryRequest } from "../../types";

export function RequestDetailsPage() {
  const { id } = useParams();
  const reqId = Number(id);
  const { token } = useAuth();
  const nav = useNavigate();
  const [item, setItem] = useState<DeliveryRequest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function run() {
      try {
        const data = await api.myRequest(token!, reqId);
        if (mounted) setItem(data.request);
      } catch (e: any) {
        if (mounted) setError(e?.message || "Failed to load");
      }
    }
    run();
    return () => {
      mounted = false;
    };
  }, [token, reqId]);

  async function onDelete() {
    if (!confirm("Delete this request? Only PENDING requests can be deleted.")) return;
    setIsDeleting(true);
    try {
      await api.deleteMyRequest(token!, reqId);
      nav("/app/requests");
    } catch (e: any) {
      setError(e?.message || "Delete failed");
    } finally {
      setIsDeleting(false);
    }
  }

  if (error)
    return (
      <div className="card border border-brand-200 bg-brand-50 text-brand-800 whitespace-pre-line">{error}</div>
    );
  if (!item) return <Loading label="Loading request..." />;

  return (
    <div className="space-y-4">
      <div className="card flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="text-lg font-semibold">Request #{item.id}</div>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <StatusBadge status={item.status} />
            <span
              className={`badge ${
                item.isSuspicious
                  ? "bg-brand-50 text-brand-800 border border-brand-200"
                  : "bg-slate-100 text-slate-700 border border-slate-200"
              }`}
            >
              Risk {item.riskScore}/100 {item.isSuspicious ? "FLAGGED" : ""}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {item.status === "PENDING" ? (
            <>
              <Link to={`/app/requests/${item.id}/edit`} className="btn-ghost">
                Edit
              </Link>
              <button onClick={onDelete} className="btn-ghost" disabled={isDeleting}>
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </>
          ) : null}
          <Link to="/app/requests" className="btn-primary">
            Back
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card space-y-3">
          <div className="text-sm font-semibold">Sender</div>
          <div className="text-sm text-slate-700">
            <div className="font-medium text-slate-900">{item.senderName}</div>
            <div>{item.senderContact}</div>
            <div className="mt-2 text-xs text-slate-500">Pickup</div>
            <div>{item.pickupAddress}</div>
          </div>
        </div>

        <div className="card space-y-3">
          <div className="text-sm font-semibold">Receiver</div>
          <div className="text-sm text-slate-700">
            <div className="font-medium text-slate-900">{item.receiverName}</div>
            <div>{item.receiverContact}</div>
            <div className="mt-2 text-xs text-slate-500">Dropoff</div>
            <div>{item.dropoffAddress}</div>
          </div>
        </div>
      </div>

      <div className="card space-y-3">
        <div className="text-sm font-semibold">Package</div>
        <div className="grid gap-4 md:grid-cols-3 text-sm text-slate-700">
          <div>
            <div className="text-xs text-slate-500">Type</div>
            <div>{item.packageType}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Declared value</div>
            <div>{item.declaredValue}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Delivery date</div>
            <div>{new Date(item.deliveryDate).toLocaleDateString()}</div>
          </div>
        </div>
        <div className="text-sm text-slate-700">
          <div className="text-xs text-slate-500">Description</div>
          <div className="whitespace-pre-wrap">{item.packageDescription}</div>
        </div>
        {item.specialInstructions ? (
          <div className="text-sm text-slate-700">
            <div className="text-xs text-slate-500">Special instructions</div>
            <div className="whitespace-pre-wrap">{item.specialInstructions}</div>
          </div>
        ) : null}
      </div>

      {item.isSuspicious ? (
        <div className="card border border-brand-200 bg-brand-50">
          <div className="text-sm font-semibold text-brand-800">Flagged reasons (for transparency)</div>
          <ul className="mt-3 list-disc pl-5 text-sm text-brand-700 space-y-1">
            {(item.suspiciousReasons || []).map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

