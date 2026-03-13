import type { DeliveryRequest, User } from "../types";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

type ApiError = {
  error?: {
    message?: string;
    details?: any;
  };
};

function prettifyField(field: string) {
  // senderContact -> Sender contact
  const withSpaces = field.replace(/([a-z])([A-Z])/g, "$1 $2");
  return withSpaces.charAt(0).toUpperCase() + withSpaces.slice(1);
}

function formatValidationDetails(details: any) {
  const fieldErrors = details?.fieldErrors;
  if (!fieldErrors || typeof fieldErrors !== "object") return null;

  const lines: string[] = [];
  for (const [field, msgs] of Object.entries(fieldErrors)) {
    if (!Array.isArray(msgs) || msgs.length === 0) continue;
    lines.push(`${prettifyField(field)}: ${String(msgs[0])}`);
  }
  return lines.length ? lines.join("\n") : null;
}

async function request<T>(path: string, opts: RequestInit = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...opts,
    headers: {
      "content-type": "application/json",
      ...(opts.headers || {})
    }
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as ApiError;
    const base = data?.error?.message || `Request failed (${res.status})`;
    const validation = formatValidationDetails(data?.error?.details);
    throw new Error(validation ? `${base}\n${validation}` : base);
  }
  if (res.status === 204) return null as T;
  return (await res.json()) as T;
}

export function authHeader(token: string | null) {
  return token ? { authorization: `Bearer ${token}` } : {};
}

export const api = {
  health: () => request<{ ok: boolean; name: string }>("/health"),

  register: (body: { fullName: string; email: string; password: string }) =>
    request<{ token: string; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(body)
    }),

  login: (body: { email: string; password: string }) =>
    request<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(body)
    }),

  me: (token: string) =>
    request<{ user: User }>("/me", {
      headers: authHeader(token)
    }),

  createRequest: (token: string, body: any) =>
    request<{ request: DeliveryRequest; risk: any }>("/requests", {
      method: "POST",
      headers: authHeader(token),
      body: JSON.stringify(body)
    }),

  myRequests: (token: string) =>
    request<{ requests: DeliveryRequest[] }>("/requests", {
      headers: authHeader(token)
    }),

  myRequest: (token: string, id: number) =>
    request<{ request: DeliveryRequest }>(`/requests/${id}`, {
      headers: authHeader(token)
    }),

  updateMyRequest: (token: string, id: number, body: any) =>
    request<{ request: DeliveryRequest; risk: any }>(`/requests/${id}`, {
      method: "PATCH",
      headers: authHeader(token),
      body: JSON.stringify(body)
    }),

  deleteMyRequest: (token: string, id: number) =>
    request<void>(`/requests/${id}`, {
      method: "DELETE",
      headers: authHeader(token)
    }),

  adminStats: (token: string) =>
    request<{ stats: { total: number; pending: number; suspicious: number; completed: number } }>(
      "/admin/stats",
      { headers: authHeader(token) }
    ),

  adminRequests: (token: string, params: { q?: string; status?: string; suspicious?: string } = {}) => {
    const qs = new URLSearchParams();
    if (params.q) qs.set("q", params.q);
    if (params.status) qs.set("status", params.status);
    if (params.suspicious) qs.set("suspicious", params.suspicious);
    const query = qs.toString() ? `?${qs.toString()}` : "";
    return request<{ requests: any[] }>(`/admin/requests${query}`, {
      headers: authHeader(token)
    });
  },

  adminUpdateStatus: (token: string, id: number, status: string) =>
    request<{ request: DeliveryRequest }>(`/admin/requests/${id}/status`, {
      method: "PATCH",
      headers: authHeader(token),
      body: JSON.stringify({ status })
    }),

  adminDeleteRequest: (token: string, id: number) =>
    request<void>(`/admin/requests/${id}`, {
      method: "DELETE",
      headers: authHeader(token)
    }),

  adminUsers: (token: string) =>
    request<{ users: User[] }>("/admin/users", {
      headers: authHeader(token)
    }),

  adminSetUserRole: (token: string, id: number, role: string) =>
    request<{ user: User }>(`/admin/users/${id}/role`, {
      method: "PATCH",
      headers: authHeader(token),
      body: JSON.stringify({ role })
    }),

  adminDeleteUser: (token: string, id: number) =>
    request<void>(`/admin/users/${id}`, {
      method: "DELETE",
      headers: authHeader(token)
    })
};

