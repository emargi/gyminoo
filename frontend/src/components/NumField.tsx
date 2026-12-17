import { useEffect, useState } from "react";

const FA = "۰۱۲۳۴۵۶۷۸۹";
const AR = "٠١٢٣٤٥٦٧٨٩";

/** Accepts Persian, Arabic-Indic or Latin digits and returns a number. */
export const toNumber = (raw: string): number => {
  if (!raw) return 0;
  const normalized = raw
    .replace(/[۰-۹]/g, (d) => String(FA.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR.indexOf(d)))
    .replace(/[^\d.-]/g, "");
  const n = Number(normalized);
  return Number.isFinite(n) ? n : 0;
};

export const toPersianDigits = (raw: string): string =>
  raw.replace(/\d/g, (d) => FA[Number(d)]);

interface Props {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  title?: string;
}

/** A number field that shows Persian digits while keeping a real
 *  numeric value underneath. Latin digits are never displayed. */
export default function NumField({
  value,
  onChange,
  min,
  max,
  step,
  placeholder = "۰",
  ariaLabel,
  className,
  title,
}: Props) {
  const [text, setText] = useState(value === 0 ? "" : toPersianDigits(String(value)));

  useEffect(() => {
    const shown = text === "" ? 0 : toNumber(text);
    if (shown !== value) {
      setText(value === 0 ? "" : toPersianDigits(String(value)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const handle = (raw: string) => {
    const shown = toPersianDigits(raw);
    setText(shown);
    let n = toNumber(raw);
    if (min !== undefined) n = Math.max(min, n);
    if (max !== undefined) n = Math.min(max, n);
    onChange(n);
  };

  return (
    <input
      className={`input num ${className ?? ""}`}
      type="text"
      inputMode="numeric"
      dir="ltr"
      value={text}
      placeholder={placeholder}
      aria-label={ariaLabel}
      title={title}
      onChange={(e) => handle(e.target.value)}
      onFocus={(e) => e.currentTarget.select()}
      onKeyDown={(e) => {
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          const delta = (e.key === "ArrowUp" ? 1 : -1) * (step ?? 1);
          let n = (value || 0) + delta;
          if (min !== undefined) n = Math.max(min, n);
          if (max !== undefined) n = Math.min(max, n);
          onChange(n);
        }
      }}
    />
  );
}
