import type { RequestStatus } from "../types";

const map: Record<RequestStatus, string> = {
  PENDING: "bg-slate-100 text-slate-700 border border-slate-200",
  UNDER_REVIEW: "bg-amber-50 text-amber-800 border border-amber-200",
  APPROVED: "bg-emerald-50 text-emerald-800 border border-emerald-200",
  REJECTED: "bg-brand-50 text-brand-800 border border-brand-200",
  IN_PROCESS: "bg-sky-50 text-sky-800 border border-sky-200",
  COMPLETED: "bg-slate-50 text-slate-800 border border-slate-200"
};

export function StatusBadge({ status }: { status: RequestStatus }) {
  return <span className={`badge ${map[status]} `}>{status.replaceAll("_", " ")}</span>;
}

