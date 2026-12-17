import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ArrowRight, ArrowLeft, KeyRound, Smartphone } from "lucide-react";
import {
  OTP_STUB,
  formatPhone,
  isValidPhone,
  normalizePhone,
  requestOtp,
  toFaDigits,
  toLatinDigits,
  useAuth,
  verifyOtp,
} from "../lib/auth";
import "./AuthForm.css";

export type AuthMode = "signin" | "signup";

interface Props {
  initialMode?: AuthMode;
  onSuccess: () => void;
  /** compact trims the heading; the dialog already has one */
  compact?: boolean;
}

export default function AuthForm({
  initialMode = "signup",
  onSuccess,
  compact = false,
}: Props) {
  const { signUp, signIn } = useAuth();

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [otpKey, setOtpKey] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const normalized = normalizePhone(phone);
  const isSignup = mode === "signup";

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setStep("phone");
    setCode("");
    setError("");
    setOtpKey((k) => k + 1);
  };

  /* ---------- step 1: phone (+ names) ---------------------- */

  const submitPhone = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (isSignup && (!firstName.trim() || !lastName.trim())) {
      setError("نام و نام خانوادگی را کامل وارد کن.");
      return;
    }
    if (!isValidPhone(normalized)) {
      setError("شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.");
      return;
    }
    setBusy(true);
    const res = await requestOtp(normalized);
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? "ارسال کد ممکن نشد.");
      return;
    }
    setCode("");
    setOtpKey((k) => k + 1);
    setStep("otp");
  };

  /* ---------- step 2: the code ----------------------------- */

  const verify = async (value: string) => {
    setBusy(true);
    const res = await verifyOtp(value);
    if (!res.ok) {
      setBusy(false);
      setError(res.error ?? "کد تأیید درست نیست.");
      setCode("");
      setOtpKey((k) => k + 1);
      return;
    }
    const c = toLatinDigits(value).replace(/\D/g, "");
    const out = isSignup
      ? await signUp({ firstName, lastName, phone: normalized, code: c })
      : await signIn({ phone: normalized, code: c });
    if (!out.ok) {
      setError(out.error);
      setCode("");
      setOtpKey((k) => k + 1);
      return;
    }
    onSuccess();
    setBusy(false);
  };

  /* auto-submit once the fourth digit lands */
  const sentFor = useRef("");
  useEffect(() => {
    if (step !== "otp" || code.length !== 4) {
      sentFor.current = "";
      return;
    }
    if (sentFor.current === code) return;
    sentFor.current = code;
    void verify(code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, step]);

  return (
    <div className="auth">
      {!compact && (
        <header className="auth__head">
          <h1 className="h2">{isSignup ? "ساخت حساب" : "ورود"}</h1>
          <p className="small">
            {isSignup
              ? "با شماره موبایل ثبت نام کن تا برنامه‌هایت ذخیره شوند."
              : "با شماره موبایل و کد تأیید وارد شو."}
          </p>
        </header>
      )}

      <ol className="auth__steps" aria-label="مراحل">
        <li className={`auth__step ${step === "phone" ? "is-current" : "is-done"}`}>
          <span className="auth__step-num num">۱</span>
          <span>شماره موبایل</span>
        </li>
        <li className={`auth__step ${step === "otp" ? "is-current" : ""}`}>
          <span className="auth__step-num num">۲</span>
          <span>کد تأیید</span>
        </li>
      </ol>

      {step === "phone" ? (
        <form className="auth__form" onSubmit={submitPhone} noValidate>
          {isSignup && (
            <div className="auth__names">
              <label className="field">
                <span className="field__label">نام</span>
                <input
                  className="input"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="مثلاً سارا"
                  autoComplete="given-name"
                  autoFocus
                />
              </label>
              <label className="field">
                <span className="field__label">نام خانوادگی</span>
                <input
                  className="input"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="مثلاً محمدی"
                  autoComplete="family-name"
                />
              </label>
            </div>
          )}

          <label className="field">
            <span className="field__label">شماره موبایل</span>
            <div className="auth__phone">
              <Smartphone size={16} strokeWidth={1.6} className="auth__phone-icon" />
              <input
                className="input auth__phone-input num"
                value={toFaDigits(phone)}
                onChange={(e) =>
                  setPhone(
                    toLatinDigits(e.target.value)
                      .replace(/\D/g, "")
                      .slice(0, 11),
                  )
                }
                placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                inputMode="tel"
                dir="rtl"
                autoComplete="tel"
                aria-label="شماره موبایل"
                autoFocus={!isSignup}
              />
            </div>
            <span className="field__hint">شماره ۱۱ رقمی با ۰۹ شروع می‌شود.</span>
          </label>

          {error && (
            <p className="auth__error" role="alert">
              {error}
            </p>
          )}

          <button className="btn btn--accent btn--lg btn--block" disabled={busy}>
            {busy ? "در حال ارسال…" : "دریافت کد تأیید"}
            {!busy && <ArrowLeft size={17} strokeWidth={1.8} />}
          </button>

          <p className="auth__switch">
            {isSignup ? "حساب داری؟" : "حساب نداری؟"}{" "}
            <button
              type="button"
              className="auth__switch-btn"
              onClick={() => switchMode(isSignup ? "signin" : "signup")}
            >
              {isSignup ? "وارد شو" : "ثبت نام کن"}
            </button>
          </p>
        </form>
      ) : (
        <div className="auth__form">
          <div className="auth__sent">
            <KeyRound size={16} strokeWidth={1.6} />
            <span className="small">
              کد چهار رقمی به شماره{" "}
              <span className="auth__sent-phone num">{formatPhone(normalized)}</span>{" "}
              فرستاده شد.
            </span>
          </div>

          <OtpInput
            key={otpKey}
            value={code}
            onChange={(v) => {
              setCode(v);
              if (error) setError("");
            }}
            disabled={busy}
          />

          <p className="auth__stub">
            در این نسخه پیامک واقعی ارسال نمی‌شود. کد تأیید:{" "}
            <span className="num auth__stub-code">{toFaDigits(OTP_STUB)}</span>
          </p>

          {error && (
            <p className="auth__error" role="alert">
              {error}
            </p>
          )}

          <div className="auth__otp-actions">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                setStep("phone");
                setCode("");
                setError("");
                setOtpKey((k) => k + 1);
              }}
            >
              <ArrowRight size={15} strokeWidth={1.8} className="icon-directional" />
              تغییر شماره
            </button>
            <button
              type="button"
              className="btn btn--glass btn--sm"
              disabled={busy || code.length !== 4}
              onClick={() => void verify(code)}
            >
              {busy ? "در حال بررسی…" : "تأیید و ورود"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   Four boxes, one code. Persian digits on screen, Latin digits
   underneath. Typing advances, backspace retreats, paste fills.
   ============================================================ */

function OtpInput({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  const chars = [0, 1, 2, 3].map((i) => value[i] ?? "");

  const focus = (i: number) => {
    const el = refs.current[Math.max(0, Math.min(3, i))];
    el?.focus();
    el?.select();
  };

  const put = (i: number, digits: string) => {
    const next = [...chars];
    if (!digits) {
      next[i] = "";
      onChange(next.join(""));
      return;
    }
    const spread = digits.slice(0, 4 - i).split("");
    spread.forEach((d, k) => {
      next[i + k] = d;
    });
    onChange(next.join(""));
    focus(i + spread.length);
  };

  return (
    <div className="otp" dir="ltr" role="group" aria-label="کد تأیید چهار رقمی">
      {[0, 1, 2, 3].map((i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className="otp__box num"
          value={toFaDigits(chars[i])}
          onChange={(e) => {
            const digits = toLatinDigits(e.target.value).replace(/\D/g, "");
            put(i, digits);
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !chars[i] && i > 0) {
              e.preventDefault();
              const next = [...chars];
              next[i - 1] = "";
              onChange(next.join(""));
              focus(i - 1);
            }
            if (e.key === "ArrowLeft" && i < 3) {
              e.preventDefault();
              focus(i + 1);
            }
            if (e.key === "ArrowRight" && i > 0) {
              e.preventDefault();
              focus(i - 1);
            }
          }}
          onPaste={(e) => {
            e.preventDefault();
            const digits = toLatinDigits(e.clipboardData.getData("text")).replace(
              /\D/g,
              "",
            );
            if (digits) put(0, digits.slice(0, 4));
          }}
          onFocus={(e) => e.currentTarget.select()}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          disabled={disabled}
          autoFocus={i === 0}
          aria-label={`رقم ${toFaDigits(String(i + 1))} کد تأیید`}
        />
      ))}
    </div>
  );
}
