import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../state/auth";

export function DashboardShell({ mode }: { mode: "user" | "admin" }) {
  const { user, logout } = useAuth();

  const links =
    mode === "admin"
      ? [
          { to: "/admin", label: "Overview" },
          { to: "/admin/requests", label: "Manage Requests" },
          { to: "/admin/suspicious", label: "Suspicious Requests" },
          { to: "/admin/users", label: "Manage Users" }
        ]
      : [
          { to: "/app", label: "Dashboard" },
          { to: "/app/requests/new", label: "Create Request" },
          { to: "/app/requests", label: "My Requests" }
        ];

  return (
    <div className="min-h-[calc(100vh-73px)]">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 py-6 md:grid-cols-[240px_1fr]">
        <aside className="card h-fit">
          <div className="mb-4">
            <div className="text-sm font-semibold">{user?.fullName}</div>
            <div className="text-xs text-slate-500">{user?.email}</div>
          </div>

          <nav className="space-y-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `block rounded-lg px-3 py-2 text-sm ${
                    isActive ? "bg-brand-50 text-brand-800 border border-brand-100" : "text-slate-700 hover:bg-slate-100"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 border-t border-slate-200 pt-4">
            <button onClick={logout} className="btn-ghost w-full">
              Logout
            </button>
          </div>
        </aside>

        <main className="space-y-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

