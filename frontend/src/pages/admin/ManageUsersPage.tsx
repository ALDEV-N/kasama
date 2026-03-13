import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { useAuth } from "../../state/auth";
import { Loading } from "../../components/Loading";
import { EmptyState } from "../../components/EmptyState";
import type { User } from "../../types";

export function ManageUsersPage() {
  const { token, user: me } = useAuth();
  const [items, setItems] = useState<User[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setError(null);
    const data = await api.adminUsers(token!);
    setItems(data.users);
  }

  useEffect(() => {
    load().catch((e: any) => setError(e?.message || "Failed to load"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function setRole(id: number, role: string) {
    await api.adminSetUserRole(token!, id, role);
    await load();
  }

  async function deleteUser(id: number) {
    if (!confirm("Delete this user permanently? This will also delete their requests.")) return;
    await api.adminDeleteUser(token!, id);
    await load();
  }

  if (error)
    return (
      <div className="card border border-brand-200 bg-brand-50 text-brand-800 whitespace-pre-line">{error}</div>
    );
  if (!items) return <Loading label="Loading users..." />;

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="text-lg font-semibold">Manage Users</div>
        <div className="text-sm text-slate-700">Change roles and manage accounts (admin-only).</div>
      </div>

      {items.length === 0 ? (
        <EmptyState title="No users found" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-slate-600">
              <tr>
                <th className="py-2">ID</th>
                <th className="py-2">Name</th>
                <th className="py-2">Email</th>
                <th className="py-2">Role</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {items.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="py-3 pr-3 font-medium">#{u.id}</td>
                  <td className="py-3 pr-3">{u.fullName}</td>
                  <td className="py-3 pr-3 text-slate-700">{u.email}</td>
                  <td className="py-3 pr-3">
                    <span
                      className={`badge ${
                        u.role === "ADMIN"
                          ? "bg-brand-50 text-brand-800 border border-brand-200"
                          : "bg-slate-100 text-slate-700 border border-slate-200"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        className="btn-ghost"
                        disabled={me?.id === u.id}
                        onClick={() => setRole(u.id, u.role === "ADMIN" ? "USER" : "ADMIN")}
                        title={me?.id === u.id ? "You cannot change your own role" : "Toggle role"}
                      >
                        Toggle Role
                      </button>
                      <button className="btn-ghost" disabled={me?.id === u.id} onClick={() => deleteUser(u.id)}>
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

