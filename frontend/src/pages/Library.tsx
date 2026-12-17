import { Link } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { useState } from "react";
import { usePlans } from "../lib/store";
import PlanCard from "../components/PlanCard";
import { fa } from "../lib/format";
import { planTotals, workoutExerciseCount } from "../lib/types";
import "./Library.css";

interface Props {
  kind: "workout" | "nutrition";
}

export default function Library({ kind }: Props) {
  const { plans, loadSamples } = usePlans();
  const [q, setQ] = useState("");

  const isWorkout = kind === "workout";
  const list = plans
    .filter((p) => p.kind === kind)
    .filter((p) => {
      if (!q.trim()) return true;
      const needle = q.trim();
      return (
        p.title.includes(needle) ||
        p.athlete.includes(needle) ||
        p.goal.includes(needle)
      );
    })
    .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt));

  const meta = (plan: (typeof plans)[number]) =>
    plan.kind === "workout"
      ? `${fa(plan.days.length)} روز · ${fa(workoutExerciseCount(plan))} حرکت`
      : `${fa(plan.meals.length)} وعده · ${fa(planTotals(plan).kcal)} کیلوکالری`;

  return (
    <div className="page lib">
      <header className="lib__head">
        <div className="stack" style={{ gap: 4 }}>
          <h1 className="h2">
            {isWorkout ? "برنامه‌های تمرینی" : "برنامه‌های غذایی"}
          </h1>
          <p className="small">
            {fa(list.length)} برنامه
            {isWorkout
              ? " — روز، حرکت، ست و استراحت"
              : " — وعده، ماده غذایی و درشت‌مغذی"}
          </p>
        </div>

        <div className="lib__tools">
          <div className="lib__search">
            <Search size={15} strokeWidth={1.7} className="lib__search-icon" />
            <input
              className="input lib__search-input"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="جست‌وجو در عنوان، ورزشکار یا هدف"
              aria-label="جست‌وجو"
            />
          </div>
          <Link
            to={`/app/${isWorkout ? "workouts" : "nutrition"}/new`}
            className="btn btn--accent"
          >
            <Plus size={16} strokeWidth={2} />
            برنامه تازه
          </Link>
        </div>
      </header>

      {list.length === 0 ? (
        <div className="empty glass lib__empty">
          <p>
            {q.trim()
              ? "چیزی با این عبارت پیدا نشد."
              : isWorkout
                ? "هنوز برنامه تمرینی نداری."
                : "هنوز برنامه غذایی نداری."}
          </p>
          {q.trim() ? (
            <button className="btn btn--glass btn--sm" onClick={() => setQ("")}>
              پاک کردن جست‌وجو
            </button>
          ) : (
            <div className="row" style={{ gap: 8 }}>
              <Link
                to={`/app/${isWorkout ? "workouts" : "nutrition"}/new`}
                className="btn btn--primary btn--sm"
              >
                ساخت برنامه
              </Link>
              <button className="btn btn--glass btn--sm" onClick={loadSamples}>
                بارگذاری نمونه
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="lib__grid">
          {list.map((p) => (
            <PlanCard key={p.id} plan={p} meta={meta(p)} />
          ))}
          <Link
            to={`/app/${isWorkout ? "workouts" : "nutrition"}/new`}
            className="tile glass"
          >
            <span className="tile__plus">
              <Plus size={20} strokeWidth={1.7} />
            </span>
            <span className="tile__title">
              {isWorkout ? "برنامه تمرینی تازه" : "برنامه غذایی تازه"}
            </span>
            <span className="tile__hint">
              از صفر بساز و با یک لینک منتشر کن
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}
