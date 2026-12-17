import "./SetPlates.css";
import { fa } from "../lib/format";

interface Props {
  done: number;
  total: number;
  size?: "sm" | "md";
}

/** The signature detail: each set is a plate on the bar, the way
 *  the logo draws them. Filled plates are sets already logged. */
export default function SetPlates({ done, total, size = "md" }: Props) {
  const n = Math.max(0, Math.min(total, 12));
  return (
    <span
      className={`plates plates--${size}`}
      role="img"
      aria-label={`${fa(done)} از ${fa(total)} ست`}
    >
      <span className="plates__bar" aria-hidden="true" />
      <span className="plates__stack" aria-hidden="true">
        {Array.from({ length: n }, (_, i) => (
          <span
            key={i}
            className={`plates__plate ${i < done ? "is-done" : ""}`}
          />
        ))}
      </span>
      <span className="plates__bar" aria-hidden="true" />
    </span>
  );
}
