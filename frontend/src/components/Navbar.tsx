import { Link, NavLink, useNavigate } from "react-router-dom";
import { CalendarDays, LogOut, ShieldCheck, Ticket } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? "bg-indigo-600 text-white"
        : "text-slate-300 hover:bg-slate-800 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600">
            <Ticket className="h-5 w-5 text-white" />
          </span>
          <span>EventPulse</span>
        </Link>

        {user ? (
          <nav className="flex items-center gap-2 sm:gap-3">
            <NavLink to="/" end className={navClass}>
              <span className="flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4" />
                Events
              </span>
            </NavLink>
            <NavLink to="/bookings" className={navClass}>
              My Bookings
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={navClass}>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" />
                  Admin
                </span>
              </NavLink>
            )}
            <div className="hidden items-center gap-2 border-l border-slate-800 pl-3 sm:flex">
              <span className="text-xs text-slate-400">
                {user.name}{" "}
                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-300">
                  {user.role}
                </span>
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-300"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </nav>
        ) : (
          <div className="flex items-center gap-2">
            <NavLink to="/login" className={navClass}>
              Login
            </NavLink>
            <NavLink
              to="/register"
              className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
            >
              Register
            </NavLink>
          </div>
        )}
      </div>
    </header>
  );
}
