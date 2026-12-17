import LZString from "lz-string";
import type { Plan } from "./types";

/* ============================================================
   Persistence — local only for now. When the backend lands,
   these two functions are the seam: swap the body, keep the API.
   ============================================================ */

const KEY = "gymino.plans.v1";

/** Plans saved before the Persian-digit pass (and any plan pasted
 *  from an older link) carry Latin digits in free-text fields. Fix
 *  them on read so the whole app stays in one numeral system. */
const FA = "۰۱۲۳۴۵۶۷۸۹";
const toFa = (v: string): string =>
  v.replace(/\d/g, (d) => FA[Number(d)]);

const normalize = (plan: Plan): Plan => {
  const p = structuredClone(plan);
  if (p.kind === "workout") {
    p.days = p.days.map((d) => ({
      ...d,
      exercises: d.exercises.map((e) => ({
        ...e,
        reps: toFa(e.reps ?? ""),
        load: toFa(e.load ?? ""),
      })),
    }));
  }
  return p;
};

export const loadPlans = (): Plan[] => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (p): p is Plan =>
          !!p && (p.kind === "workout" || p.kind === "nutrition") && !!p.id,
      )
      .map(normalize);
  } catch {
    return [];
  }
};

export const savePlans = (plans: Plan[]): void => {
  try {
    localStorage.setItem(KEY, JSON.stringify(plans));
  } catch {
    /* quota or private mode — the app still works in memory */
  }
};

/* ============================================================
   Share — the whole plan travels in the link. No account,
   no server, nothing to expire.
   ============================================================ */

export const encodePlan = (plan: Plan): string =>
  LZString.compressToEncodedURIComponent(JSON.stringify(plan));

export const decodePlan = (payload: string): Plan | null => {
  try {
    const json = LZString.decompressFromEncodedURIComponent(payload);
    if (!json) return null;
    const plan = JSON.parse(json);
    if (!plan || (plan.kind !== "workout" && plan.kind !== "nutrition"))
      return null;
    return normalize(plan as Plan);
  } catch {
    return null;
  }
};

/* The payload stays in the hash so it never reaches the server:
   no URL-length limit, and the plan is not stored anywhere. */
export const shareUrl = (plan: Plan): string => {
  return `${window.location.origin}/p#${encodePlan(plan)}`;
};
