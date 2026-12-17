import { useMemo, useState, useEffect } from "react";
import { useLocation, useNavigate, useParams, Link } from "react-router-dom";
import {
  Copy,
  Check,
  Download,
  Printer,
  Share2,
} from "lucide-react";
import { decodePlan, shareUrl } from "../lib/storage";
import { api } from "../lib/api";
import { usePlans } from "../lib/store";
import { useAuth } from "../lib/auth";
import AuthDialog from "../components/AuthDialog";
import type { NutritionPlan, WorkoutPlan, Plan } from "../lib/types";
import {
  mealTotals,
  planTotals,
  workoutExerciseCount,
  workoutVolume,
} from "../lib/types";
import { fa, faDate, faRest } from "../lib/format";
import Logo from "../components/Logo";
import MacroRing from "../components/MacroRing";
import SetPlates from "../components/SetPlates";
import "./PublicPlan.css";

export default function PublicPlan() {
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = useParams<{ token: string }>();
  const { upsert } = usePlans();
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [gate, setGate] = useState(false);

  /* /p/<token> — published plans served by the API. */
  const [fetched, setFetched] = useState<Record<string, unknown> | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    api
      .sharedPlan(token)
      .then((r) => {
        if (alive) setFetched(r.data);
      })
      .catch(() => {
        if (alive) setLoadError(true);
      });
    return () => {
      alive = false;
    };
  }, [token]);

  /* /p#<payload> — and the old /#/p/<payload> still decodes. */
  const payload = location.hash
    .replace(/^#/, "")
    .replace(/^\/?p\//, "")
    .trim();

  const decoded = useMemo(
    () => (payload ? decodePlan(payload) : null),
    [payload],
  );

  const plan = (token ? fetched : decoded) as Plan | null;

  if (!plan) {
    return (
      <div className="pub">
        <div className="pub__sheet">
          <div className="empty glass" style={{ borderRadius: 20 }}>
            <p>
              {loadError
                ? "این لینک معتبر نیست یا برنامه از انتشار خارج شده."
                : token
                  ? "در حال دریافت برنامه…"
                  : "این لینک معتبر نیست یا ناقص کپی شده."}
            </p>
            <Link to="/app" className="btn btn--glass btn--sm">
              رفتن به میزکار
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isWorkout = plan.kind === "workout";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl(plan));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  const commitImport = () => {
    const copyPlan = {
      ...plan,
      id: Math.random().toString(36).slice(2, 10),
      title: `${plan.title} — کپی`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    void upsert(copyPlan);
    navigate(`/app/${isWorkout ? "workouts" : "nutrition"}/${copyPlan.id}`);
  };

  const importToMine = () => {
    if (!user) {
      setGate(true);
      return;
    }
    commitImport();
  };

  return (
    <div className="pub">
      <header className="pub__bar">
        <Link to="/" className="pub__brand" aria-label="جیمینو">
          <Logo size={30} withWordmark />
        </Link>
        <div className="pub__bar-actions">
          <button className="btn btn--glass btn--sm" onClick={copy}>
            {copied ? (
              <Check size={14} strokeWidth={2.2} />
            ) : (
              <Copy size={14} strokeWidth={1.7} />
            )}
            {copied ? "کپی شد" : "کپی لینک"}
          </button>
          <button
            className="btn btn--glass btn--sm pub__hide-sm"
            onClick={() => window.print()}
          >
            <Printer size={14} strokeWidth={1.7} />
            چاپ
          </button>
          <button className="btn btn--accent btn--sm" onClick={importToMine}>
            <Download size={14} strokeWidth={1.9} />
            افزودن به برنامه‌های من
          </button>
        </div>
      </header>

      <article className="pub__sheet">
        <div className="pub__head">
          <div className="stack" style={{ gap: 8 }}>
            <span className={`chip ${isWorkout ? "chip--brand" : "chip--ok"}`}>
              {isWorkout ? "برنامه تمرینی" : "برنامه غذایی"}
            </span>
            <h1 className="pub__title">{plan.title}</h1>
            <p className="pub__meta">
              {plan.athlete && (
                <>
                  <span>{plan.athlete}</span>
                  <span className="pub__dot" />
                </>
              )}
              <span>{plan.goal}</span>
              <span className="pub__dot" />
              <span>آخرین ویرایش {faDate(plan.updatedAt)}</span>
            </p>
          </div>
        </div>

        {plan.notes && (
          <div className="pub__notes">
            <span className="pub__notes-label">توضیح مربی</span>
            <p>{plan.notes}</p>
          </div>
        )}

        {isWorkout ? (
          <WorkoutView plan={plan as WorkoutPlan} />
        ) : (
          <NutritionView plan={plan as NutritionPlan} />
        )}

        <footer className="pub__foot">
          <span className="small">
            ساخته‌شده با جیمینو · {faDate(plan.createdAt)}
          </span>
          <button className="btn btn--ghost btn--sm" onClick={copy}>
            <Share2 size={14} strokeWidth={1.7} />
            اشتراک‌گذاری
          </button>
        </footer>
      </article>

      <AuthDialog
        open={gate}
        mode="signup"
        reason="برای افزودن این برنامه به برنامه‌هایت، اول وارد شو یا حساب بساز."
        onClose={() => setGate(false)}
        onSuccess={() => {
          setGate(false);
          commitImport();
        }}
      />
    </div>
  );
}

/* ============================================================
   Read-only views. These are what an athlete actually reads,
   so they get the care: real type hierarchy, no editing chrome.
   ============================================================ */

function WorkoutView({ plan }: { plan: WorkoutPlan }) {
  return (
    <>
      <div className="pub__facts">
        <div className="fact">
          <span className="fact__label">سطح</span>
          <span className="fact__value">{plan.level}</span>
        </div>
        <div className="fact">
          <span className="fact__label">مدت</span>
          <span className="fact__value num">{fa(plan.weeks)} هفته</span>
        </div>
        <div className="fact">
          <span className="fact__label">روز در هفته</span>
          <span className="fact__value num">{fa(plan.days.length)}</span>
        </div>
        <div className="fact">
          <span className="fact__label">کل ست</span>
          <span className="fact__value num">{fa(workoutVolume(plan))}</span>
        </div>
      </div>

      <div className="pub__days">
        {plan.days.map((day, i) => (
          <section className="pubday" key={day.id}>
            <header className="pubday__head">
              <span className="pubday__index num">{fa(i + 1)}</span>
              <div className="stack" style={{ gap: 0 }}>
                <h2 className="pubday__title">{day.title}</h2>
                {day.focus && <p className="pubday__focus">{day.focus}</p>}
              </div>
              <span className="pubday__count num">
                {fa(day.exercises.length)} حرکت
              </span>
            </header>

            <div className="pubex pubex--head" aria-hidden="true">
              <span>حرکت</span>
              <span>ست</span>
              <span>تکرار</span>
              <span>بار</span>
              <span>استراحت</span>
            </div>

            {day.exercises.map((ex) => (
              <div className="pubex" key={ex.id}>
                <div className="pubex__main">
                  <span className="pubex__name">{ex.name || "—"}</span>
                  {ex.note && <span className="pubex__note">{ex.note}</span>}
                </div>
                <div className="pubex__sets">
                  <SetPlates done={0} total={Number(ex.sets) || 0} size="sm" />
                  <span className="num">{fa(ex.sets)}</span>
                </div>
                <span className="pubex__reps num">{ex.reps || "—"}</span>
                <span className="pubex__load">{ex.load || "—"}</span>
                <span className="pubex__rest num">{faRest(ex.restSec)}</span>
              </div>
            ))}
          </section>
        ))}
      </div>

      <p className="pub__summary small num">
        {fa(plan.days.length)} روز · {fa(workoutExerciseCount(plan))} حرکت ·{" "}
        {fa(workoutVolume(plan))} ست در هفته
      </p>
    </>
  );
}

function NutritionView({ plan }: { plan: NutritionPlan }) {
  const totals = planTotals(plan);

  return (
    <>
      <div className="pub__ring">
        <MacroRing
          kcal={totals.kcal}
          target={plan.targets.kcal}
          protein={totals.protein}
          carbs={totals.carbs}
          fat={totals.fat}
          proteinTarget={plan.targets.protein}
          carbsTarget={plan.targets.carbs}
          fatTarget={plan.targets.fat}
        />
      </div>

      <div className="pub__meals">
        {plan.meals.map((meal) => {
          const t = mealTotals(meal);
          return (
            <section className="pubmeal" key={meal.id}>
              <header className="pubmeal__head">
                <h2 className="pubmeal__title">{meal.title}</h2>
                {meal.time && (
                  <span className="pubmeal__time num">{meal.time}</span>
                )}
                <span className="pubmeal__kcal num">{fa(t.kcal)} کیلوکالری</span>
              </header>

              <div className="pubfood pubfood--head" aria-hidden="true">
                <span>ماده غذایی</span>
                <span>مقدار</span>
                <span>کالری</span>
                <span>پروتئین</span>
                <span>کربوهیدرات</span>
                <span>چربی</span>
              </div>

              {meal.items.map((f) => (
                <div className="pubfood" key={f.id}>
                  <span className="pubfood__name">{f.name || "—"}</span>
                  <span className="pubfood__amount">{f.amount || "—"}</span>
                  <span className="num">{fa(f.kcal)}</span>
                  <span className="num">{fa(f.protein)}</span>
                  <span className="num">{fa(f.carbs)}</span>
                  <span className="num">{fa(f.fat)}</span>
                </div>
              ))}

              <footer className="pubmeal__foot num">
                <span>جمع وعده</span>
                <span>{fa(t.kcal)} کیلوکالری</span>
                <span>پ {fa(t.protein)}</span>
                <span>ک {fa(t.carbs)}</span>
                <span>چ {fa(t.fat)}</span>
              </footer>
            </section>
          );
        })}
      </div>
    </>
  );
}
