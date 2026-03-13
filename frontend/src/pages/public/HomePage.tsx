import { Link } from "react-router-dom";
import { useAuth } from "../../state/auth";
import logo from "../../assets/kasama-logo.svg";

export function HomePage() {
  const { isAuthed, role } = useAuth();

  return (
    <div className="bg-gradient-to-b from-white via-white to-rose-50">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-10 lg:flex-row lg:items-center">
        <div className="flex-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-rose-50 px-3 py-1 text-[11px] font-medium text-brand-700 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Smart AI-Based Logistics Security
          </div>
          <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            Detect suspicious delivery requests
            <span className="block text-brand-600">before they reach your doorstep.</span>
          </h1>
          <p className="mt-4 text-sm text-slate-700 sm:text-base">
            KASAMA scores every delivery request using explainable, rule-based risk signals and highlights
            suspicious activity for admin review—perfect for demonstrating AI-assisted decision support in a capstone.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {isAuthed ? (
              <Link to={role === "ADMIN" ? "/admin" : "/app"} className="btn-primary">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn-primary">
                  Get Started – Create Account
                </Link>
                <Link to="/login" className="btn-ghost">
                  I already have an account
                </Link>
              </>
            )}
            <Link to="/about" className="btn-ghost">
              Learn how detection works
            </Link>
          </div>

          <div className="mt-6 grid gap-3 text-xs text-slate-600 sm:grid-cols-3">
            <div className="rounded-lg border border-rose-100 bg-white p-3">
              <div className="font-semibold text-slate-900">Rule-based AI</div>
              <p className="mt-1">
                Risk score (0–100) based on value, contacts, keywords, addresses, duplicates, and volume.
              </p>
            </div>
            <div className="rounded-lg border border-rose-100 bg-white p-3">
              <div className="font-semibold text-slate-900">Explainable reasons</div>
              <p className="mt-1">
                Every flagged request includes clear suspicious reasons that you can defend in your presentation.
              </p>
            </div>
            <div className="rounded-lg border border-rose-100 bg-white p-3">
              <div className="font-semibold text-slate-900">Capstone-ready</div>
              <p className="mt-1">
                Clean React + Express + MySQL stack with dashboards, CRUD, and security-focused design.
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1">
          <div className="relative mx-auto max-w-md">
            <div className="pointer-events-none absolute -inset-6 rounded-3xl bg-brand-100 blur-3xl" />
            <div className="relative card border-brand-200 bg-white">
              <div className="flex items-center gap-3">
                <img src={logo} alt="KASAMA logo" className="h-10 w-10" />
                <div>
                  <div className="text-sm font-semibold">KASAMA Risk Monitor</div>
                  <div className="text-xs text-slate-400">Live snapshot of delivery security</div>
                </div>
              </div>

              <div className="mt-4 grid gap-3 text-xs text-slate-700 sm:grid-cols-2">
                <div className="rounded-xl border border-rose-100 bg-rose-50 p-3">
                  <div className="text-[11px] text-slate-500">Suspicious Requests</div>
                  <div className="mt-2 text-2xl font-semibold text-brand-600">3</div>
                  <div className="mt-1 text-[11px] text-brand-700">
                    High value, invalid contacts, and unusual addresses.
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[11px] text-slate-500">Today&apos;s Requests</div>
                  <div className="mt-2 text-2xl font-semibold text-emerald-600">18</div>
                  <div className="mt-1 text-[11px] text-emerald-700">
                    Most requests are safe, but risky ones stand out.
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Example flagged request</span>
                  <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-semibold text-rose-200">
                    RISK 82 / 100
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-200">
                  High-value package with vague dropoff point, repeated within 10 minutes, and suspicious
                  keywords in the description.
                </p>
                <ul className="mt-2 flex flex-wrap gap-1.5 text-[10px] text-rose-100">
                  <li className="rounded-full bg-rose-500/20 px-2 py-0.5">Very high declared value</li>
                  <li className="rounded-full bg-rose-500/20 px-2 py-0.5">Unusual address pattern</li>
                  <li className="rounded-full bg-rose-500/20 px-2 py-0.5">
                    Suspicious keywords
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

