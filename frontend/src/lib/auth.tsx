import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { api } from "./api";
import type { ApiAccount } from "./api";

/* ============================================================
   Accounts — Django session auth (phone + OTP).

   The session lives in the browser cookie; this context only
   mirrors who is signed in and exposes signUp/signIn/signOut
   with the same shapes the screens already use.
   ============================================================ */

export interface Account {
  id: string;
  phone: string;
  firstName: string;
  lastName: string;
  createdAt: string;
}

/* ---------- digits & phone ---------------------------------- */

const FA = "۰۱۲۳۴۵۶۷۸۹";
const AR = "٠١٢٣٤٥٦٧٨٩";

export const toLatinDigits = (raw: string): string =>
  raw
    .replace(/[۰-۹]/g, (d) => String(FA.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR.indexOf(d)));

export const toFaDigits = (raw: string): string =>
  raw.replace(/\d/g, (d) => FA[Number(d)]);

/** 09123456789 · ۰۹۱۲۳۴۵۶۷۸۹ · +98 912 345 6789 → 09123456789 */
export const normalizePhone = (raw: string): string => {
  let d = toLatinDigits(raw).replace(/\D/g, "");
  if (d.startsWith("0098")) d = "0" + d.slice(4);
  else if (d.startsWith("98") && d.length === 12) d = "0" + d.slice(2);
  else if (d.startsWith("9") && d.length === 10) d = "0" + d;
  return d;
};

export const isValidPhone = (phone: string): boolean => /^09\d{9}$/.test(phone);

/** 09123456789 → ۰۹۱۲ ۳۴۵ ۶۷۸۹ */
export const formatPhone = (phone: string): string => {
  const d = normalizePhone(phone);
  if (!/^09\d{9}$/.test(d)) return toFaDigits(d);
  return toFaDigits(`${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}`);
};

export const fullName = (a: Account): string =>
  `${a.firstName} ${a.lastName}`.trim();

/* ---------- the OTP seam ------------------------------------ */

/** Fixed code until a real SMS provider is wired up. */
export const OTP_STUB = "1234";

export const requestOtp = async (
  phone: string,
): Promise<{ ok: boolean; error?: string }> => {
  if (!isValidPhone(phone)) {
    return { ok: false, error: "شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود." };
  }
  try {
    await api.requestOtp(phone);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "خطا" };
  }
};

export const verifyOtp = async (
  code: string,
): Promise<{ ok: boolean; error?: string }> => {
  const c = toLatinDigits(code).replace(/\D/g, "");
  if (c.length !== 4) return { ok: false, error: "کد تأیید چهار رقمی است." };
  if (c !== OTP_STUB) return { ok: false, error: "کد تأیید درست نیست." };
  return { ok: true };
};

/* ---------- server sync -------------------------------------- */

const toAccount = (a: ApiAccount): Account => ({
  id: a.id,
  phone: a.phone,
  firstName: a.firstName,
  lastName: a.lastName,
  createdAt: a.createdAt,
});

/* ---------- context ----------------------------------------- */

type Result = { ok: true } | { ok: false; error: string };

interface AuthValue {
  user: Account | null;
  hasAccount: (phone: string) => boolean;
  signUp: (input: {
    firstName: string;
    lastName: string;
    phone: string;
    code: string;
  }) => Promise<Result>;
  signIn: (input: { phone: string; code: string }) => Promise<Result>;
  signOut: () => void;
  /** updates first/last name on the server and in the context */
  updateProfile: (input: {
    firstName: string;
    lastName: string;
  }) => Promise<Result>;
}

const Ctx = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Account | null>(null);
  const [ready, setReady] = useState(false);

  /* restore the session cookie on first paint */
  useEffect(() => {
    let alive = true;
    api
      .me()
      .then((r) => {
        if (alive) setUser(r.user ? toAccount(r.user) : null);
      })
      .catch(() => undefined)
      .finally(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      user,
      hasAccount: () => true, // the server decides; no local list
      signUp: async ({ firstName, lastName, phone, code }) => {
        try {
          const r = await api.signUp({ firstName, lastName, phone, code });
          if (r.user) setUser(toAccount(r.user));
          return { ok: true };
        } catch (e) {
          return {
            ok: false,
            error: e instanceof Error ? e.message : "ثبت نام ممکن نشد.",
          };
        }
      },
      signIn: async ({ phone, code }) => {
        try {
          const r = await api.verifyOtp(phone, code);
          if (r.user) setUser(toAccount(r.user));
          return { ok: true };
        } catch (e) {
          return {
            ok: false,
            error: e instanceof Error ? e.message : "ورود ممکن نشد.",
          };
        }
      },
      signOut: () => {
        api.logout().catch(() => undefined);
        setUser(null);
      },
      updateProfile: async ({ firstName, lastName }) => {
        try {
          const r = await api.updateMe({ firstName, lastName });
          if (r.user) setUser(toAccount(r.user));
          return { ok: true };
        } catch (e) {
          return {
            ok: false,
            error: e instanceof Error ? e.message : "ذخیره تغییرات ممکن نشد.",
          };
        }
      },
    }),
    [user],
  );

  if (!ready) return null; // avoid a flash of the guest UI

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
