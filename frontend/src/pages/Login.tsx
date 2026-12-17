import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import AuthForm from "../components/AuthForm";
import type { AuthMode } from "../components/AuthForm";
import Logo from "../components/Logo";
import { useAuth } from "../lib/auth";
import "./Login.css";

export default function Login() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const params = new URLSearchParams(location.search);
  const next = params.get("next") || "/app";
  const mode: AuthMode = params.get("mode") === "signin" ? "signin" : "signup";

  if (user) return <Navigate to={next} replace />;

  return (
    <div className="login">
      <header className="login__bar">
        <Link to="/" className="login__brand">
          <Logo size={32} withWordmark />
        </Link>
        <Link to="/" className="btn btn--ghost btn--sm">
          <ArrowRight size={15} strokeWidth={1.8} className="icon-directional" />
          بازگشت به صفحه اصلی
        </Link>
      </header>

      <main className="login__panel glass glass--sheen">
        <AuthForm
          initialMode={mode}
          onSuccess={() => navigate(next, { replace: true })}
        />
      </main>
    </div>
  );
}
