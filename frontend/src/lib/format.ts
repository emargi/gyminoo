/* Persian-first formatting. One digit system across the whole app:
   Persian (۰-۹). Latin digits are only ever used inside inputs. */

const faNum = new Intl.NumberFormat("fa-IR");
const faNum1 = new Intl.NumberFormat("fa-IR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** 2400 → ۲٬۴۰۰ */
export const fa = (n: number | string): string => {
  const v = typeof n === "string" ? Number(n) : n;
  if (!Number.isFinite(v)) return "—";
  return faNum.format(v);
};

/** 1.5 → ۱٫۵ */
export const faDecimal = (n: number): string =>
  Number.isFinite(n) ? faNum1.format(n) : "—";

/** seconds → «۱:۳۰» */
export const faClock = (totalSec: number): string => {
  const s = Math.max(0, Math.round(totalSec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${fa(m)}:${r.toString().padStart(2, "0").replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)])}`;
};

/** 90 → «۹۰ ثانیه» */
export const faRest = (sec: number): string => {
  const s = Number(sec) || 0;
  if (s < 60) return `${fa(s)} ثانیه`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return r === 0 ? `${fa(m)} دقیقه` : `${fa(m)} دقیقه و ${fa(r)} ثانیه`;
};

const dateFmt = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

export const faDate = (iso: string): string => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return dateFmt.format(d);
};

export const faRelative = (iso: string): string => {
  const d = new Date(iso).getTime();
  if (Number.isNaN(d)) return "—";
  const diff = Date.now() - d;
  const min = Math.round(diff / 60000);
  if (min < 1) return "همین حالا";
  if (min < 60) return `${fa(min)} دقیقه پیش`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${fa(hr)} ساعت پیش`;
  const day = Math.round(hr / 24);
  if (day < 30) return `${fa(day)} روز پیش`;
  return faDate(iso);
};

/** percent, clamped, rounded */
export const pct = (part: number, whole: number): number => {
  if (!whole || whole <= 0) return 0;
  return Math.max(0, Math.min(999, Math.round((part / whole) * 100)));
};
