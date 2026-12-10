import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { CalendarDays, LogOut, Menu, ShieldCheck, Ticket, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Button } from "./Button";

export function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate("/login");
  };

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-1.5 rounded-full text-[14px] font-normal transition-colors ${
      isActive
        ? "bg-[#b9b9f9]/40 text-[#4434d4]"
        : "text-[#273951] hover:text-[#533afd]"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#e3e8ee] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-3 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[18px] font-normal tracking-[-0.2px] text-[#0d253d]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#533afd] text-white">
            <Ticket className="h-4 w-4" />
          </span>
          <span>EventPulse</span>
        </Link>

        {/* Desktop Nav */}
        {user ? (
          <nav className="hidden items-center gap-2 md:flex">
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

            <div className="mx-2 h-5 w-px bg-[#e3e8ee]" />

            <span className="text-[13px] text-[#64748d]">
              {user.name}{" "}
              <span className="ml-1 rounded-full bg-[#f6f9fc] border border-[#e3e8ee] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#273951]">
                {user.role}
              </span>
            </span>

            <Button variant="subtle" size="sm" onClick={handleLogout} className="ml-2">
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </Button>
          </nav>
        ) : (
          <div className="hidden items-center gap-3 md:flex">
            <NavLink to="/login" className={navClass}>
              Sign in
            </NavLink>
            <Link to="/register">
              <Button variant="primary" size="sm">
                Create account
              </Button>
            </Link>
          </div>
        )}

        {/* Mobile Hamburger */}
        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e3e8ee] text-[#0d253d] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#e3e8ee] bg-white px-4 py-4 md:hidden">
          {user ? (
            <div className="flex flex-col gap-2">
              <NavLink to="/" end className={navClass} onClick={() => setMobileOpen(false)}>
                Events
              </NavLink>
              <NavLink to="/bookings" className={navClass} onClick={() => setMobileOpen(false)}>
                My Bookings
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={navClass} onClick={() => setMobileOpen(false)}>
                  Admin Console
                </NavLink>
              )}
              <div className="my-2 border-t border-[#e3e8ee] pt-3 flex items-center justify-between">
                <span className="text-[13px] text-[#64748d]">
                  {user.name} ({user.role})
                </span>
                <Button variant="subtle" size="sm" onClick={handleLogout}>
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="rounded-full border border-[#e3e8ee] px-4 py-2.5 text-center text-[14px] text-[#0d253d]"
              >
                Sign in
              </Link>
              <Link to="/register" onClick={() => setMobileOpen(false)}>
                <Button variant="primary" className="w-full">
                  Create account
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
