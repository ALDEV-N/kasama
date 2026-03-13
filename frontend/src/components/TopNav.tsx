import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../state/auth";
import logo from "../assets/kasama-logo.svg";

export function TopNav() {
  const { isAuthed, role, logout, user } = useAuth();

  return (
    <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="KASAMA logo" className="h-9 w-9" />
          <div>
            <div className="text-sm font-semibold leading-tight tracking-wide text-brand-700">KASAMA</div>
            <div className="text-xs text-slate-500 leading-tight">
              Smart Logistics Security
            </div>
          </div>
        </Link>

        <nav className="flex items-center gap-4 text-sm">
          <NavLink to="/about" className="text-slate-600 hover:text-brand-700">
            About
          </NavLink>
          {isAuthed ? (
            <>
              <NavLink
                to={role === "ADMIN" ? "/admin" : "/app"}
                className="text-slate-600 hover:text-brand-700"
              >
                Dashboard
              </NavLink>
              <div className="hidden sm:block text-xs text-slate-500">
                {user?.fullName} ({role})
              </div>
              <button onClick={logout} className="btn-ghost">
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="btn-ghost">
                Login
              </NavLink>
              <NavLink to="/register" className="btn-primary">
                Register
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

