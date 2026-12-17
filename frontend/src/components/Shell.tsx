import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Dumbbell,
  Salad,
  LayoutGrid,
  Plus,
  Menu,
  X,
  LogIn,
  LogOut,
  UserRound,
} from "lucide-react";
import Logo from "./Logo";
import { usePlans } from "../lib/store";
import { formatPhone, fullName, useAuth } from "../lib/auth";
import { fa } from "../lib/format";
import "./Shell.css";

const nav = [
  { to: "/app", label: "میزکار", icon: LayoutGrid, end: true },
  { to: "/app/workouts", label: "برنامه‌های تمرینی", icon: Dumbbell },
  { to: "/app/nutrition", label: "برنامه‌های غذایی", icon: Salad },
];

export default function Shell() {
  const { plans } = usePlans();
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const workoutCount = plans.filter((p) => p.kind === "workout").length;
  const nutritionCount = plans.filter((p) => p.kind === "nutrition").length;

  const counts: Record<string, number> = {
    "/app/workouts": workoutCount,
    "/app/nutrition": nutritionCount,
  };

  return (
    <div className="app">
      <button
        className={`rail__toggle ${open ? "is-open" : ""}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "بستن منو" : "باز کردن منو"}
      >
        {open ? <X size={18} strokeWidth={1.6} /> : <Menu size={18} strokeWidth={1.6} />}
      </button>

      <aside className={`rail glass ${open ? "is-open" : ""}`}>
        <div className="rail__brand">
          <Logo size={38} withWordmark />
        </div>

        <nav className="rail__nav" aria-label="ناوبری اصلی">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `rail__link ${isActive ? "is-active" : ""}`
              }
            >
              <Icon size={17} strokeWidth={1.6} className="rail__icon" />
              <span className="rail__label">{label}</span>
              {counts[to] !== undefined && counts[to] > 0 && (
                <span className="rail__count num">{fa(counts[to])}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="rail__new">
          <span className="rail__new-label">ساخت تازه</span>
          <NavLink to="/app/workouts/new" className="rail__action">
            <Plus size={15} strokeWidth={1.8} />
            برنامه تمرینی
          </NavLink>
          <NavLink to="/app/nutrition/new" className="rail__action">
            <Plus size={15} strokeWidth={1.8} />
            برنامه غذایی
          </NavLink>
        </div>

        <div className="rail__foot">
          {user ? (
            <>
              <span className="rail__avatar" aria-hidden="true">
                <UserRound size={16} strokeWidth={1.7} />
              </span>
              <span className="rail__who">
                <span className="rail__name">{fullName(user)}</span>
                <span className="rail__phone num" dir="ltr">
                  {formatPhone(user.phone)}
                </span>
              </span>
              <button
                className="btn btn--ghost btn--icon btn--sm rail__signout"
                onClick={() => {
                  signOut();
                  navigate("/");
                }}
                aria-label="خروج از حساب"
                title="خروج از حساب"
              >
                <LogOut size={15} strokeWidth={1.7} />
              </button>
            </>
          ) : (
            <>
              <span className="dot" />
              <span className="small rail__guest">مهمان — بدون حساب</span>
              <button
                className="btn btn--glass btn--sm rail__signin"
                onClick={() => navigate("/login?mode=signin&next=/app")}
              >
                <LogIn size={14} strokeWidth={1.7} />
                ورود
              </button>
            </>
          )}
        </div>
      </aside>

      {open && (
        <button
          className="rail__scrim"
          onClick={() => setOpen(false)}
          aria-label="بستن منو"
        />
      )}

      <main className="app__main">
        <Outlet />
      </main>
    </div>
  );
}
