import "./MacroRing.css";
import { fa } from "../lib/format";

interface Props {
  kcal: number;
  target: number;
  protein: number;
  carbs: number;
  fat: number;
  proteinTarget: number;
  carbsTarget: number;
  fatTarget: number;
}

/** The one rich element on the nutrition screen: a ring that
 *  reads as a plate, split by macro share. */
export default function MacroRing({
  kcal,
  target,
  protein,
  carbs,
  fat,
  proteinTarget,
  carbsTarget,
  fatTarget,
}: Props) {
  const R = 62;
  const C = 2 * Math.PI * R;
  const pCal = protein * 4;
  const cCal = carbs * 4;
  const fCal = fat * 9;
  const macroCal = pCal + cCal + fCal;
  const fill = Math.min(1, target > 0 ? kcal / target : 0);

  const share = (v: number) => (macroCal > 0 ? v / macroCal : 0);
  const gap = 3;

  const seg = (value: number, offsetShare: number) => {
    const len = Math.max(0, share(value) * C * fill - gap);
    return {
      dash: `${len} ${C - len}`,
      offset: -offsetShare * C * fill,
    };
  };

  const sP = seg(pCal, 0);
  const sC = seg(cCal, share(pCal));
  const sF = seg(fCal, share(pCal) + share(cCal));

  const over = kcal > target && target > 0;

  return (
    <div className="ring">
      <div className="ring__dial">
        <svg viewBox="0 0 160 160" className="ring__svg" aria-hidden="true">
        <defs>
          <linearGradient id="ring-p" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffa27c" />
            <stop offset="1" stopColor="#ff7a45" />
          </linearGradient>
          <linearGradient id="ring-c" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7fe3b4" />
            <stop offset="1" stopColor="#2fd08a" />
          </linearGradient>
          <linearGradient id="ring-f" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#a894ff" />
            <stop offset="1" stopColor="#7c5cff" />
          </linearGradient>
        </defs>

        <circle
          cx="80"
          cy="80"
          r={R}
          fill="none"
          stroke="rgba(255,255,255,0.07)"
          strokeWidth="13"
        />
        <g transform="rotate(-90 80 80)" strokeLinecap="round">
          <circle
            cx="80"
            cy="80"
            r={R}
            fill="none"
            stroke="url(#ring-p)"
            strokeWidth="13"
            strokeDasharray={sP.dash}
            strokeDashoffset={sP.offset}
          />
          <circle
            cx="80"
            cy="80"
            r={R}
            fill="none"
            stroke="url(#ring-c)"
            strokeWidth="13"
            strokeDasharray={sC.dash}
            strokeDashoffset={sC.offset}
          />
          <circle
            cx="80"
            cy="80"
            r={R}
            fill="none"
            stroke="url(#ring-f)"
            strokeWidth="13"
            strokeDasharray={sF.dash}
            strokeDashoffset={sF.offset}
          />
        </g>
      </svg>

        <div className="ring__center">
          <span className={`ring__kcal num ${over ? "is-over" : ""}`}>
            {fa(Math.round(kcal))}
          </span>
          <span className="ring__unit">کیلوکالری</span>
          <span className="ring__target num">
            از {fa(Math.round(target))}
          </span>
        </div>
      </div>

      <ul className="ring__legend">
        {[
          { k: "p", name: "پروتئین", val: protein, tgt: proteinTarget },
          { k: "c", name: "کربوهیدرات", val: carbs, tgt: carbsTarget },
          { k: "f", name: "چربی", val: fat, tgt: fatTarget },
        ].map((m) => {
          const pct = m.tgt > 0 ? Math.round((m.val / m.tgt) * 100) : 0;
          const over = m.tgt > 0 && m.val > m.tgt;
          return (
            <li key={m.k}>
              <span className={`ring__key ring__key--${m.k}`} />
              <span className="ring__name">{m.name}</span>
              <span className="ring__meter">
                <span
                  className={`ring__meter-fill ring__meter-fill--${m.k} ${
                    over ? "is-over" : ""
                  }`}
                  style={{ width: `${Math.min(100, pct)}%` }}
                />
              </span>
              <span className="ring__val num">
                {fa(Math.round(m.val))}
                <span className="ring__of">/{fa(Math.round(m.tgt))}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
