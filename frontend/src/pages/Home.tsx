import { Link } from "react-router-dom";
import { ArrowLeft, Dumbbell, Salad, Share2, Plus } from "lucide-react";
import { usePlans } from "../lib/store";
import { useAuth } from "../lib/auth";
import PlanCard from "../components/PlanCard";
import { fa, faDate } from "../lib/format";
import {
  planTotals,
  workoutExerciseCount,
  workoutVolume,
} from "../lib/types";
import type { NutritionPlan, WorkoutPlan } from "../lib/types";
import "./Home.css";

export default function Home() {
  const { plans, loadSamples } = usePlans();
  const { user } = useAuth();

  const workouts = plans.filter((p): p is WorkoutPlan => p.kind === "workout");
  const nutrition = plans.filter(
    (p): p is NutritionPlan => p.kind === "nutrition",
  );

  const totalSets = workouts.reduce((s, p) => s + workoutVolume(p), 0);
  const totalExercises = workouts.reduce(
    (s, p) => s + workoutExerciseCount(p),
    0,
  );
  const avgKcal =
    nutrition.length > 0
      ? Math.round(
          nutrition.reduce((s, p) => s + planTotals(p).kcal, 0) /
            nutrition.length,
        )
      : 0;

  const recent = [...plans]
    .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))
    .slice(0, 4);

  const meta = (plan: (typeof plans)[number]) =>
    plan.kind === "workout"
      ? `${fa(plan.days.length)} روز · ${fa(workoutExerciseCount(plan))} حرکت`
      : `${fa(plan.meals.length)} وعده · ${fa(planTotals(plan).kcal)} کیلوکالری`;

  return (
    <div className="page home">
      <header className="home__head">
        <div className="stack" style={{ gap: 6 }}>
          <p className="eyebrow">{faDate(new Date().toISOString())}</p>
          <h1 className="h1">میزکار</h1>
          <p className="lead home__sub">
            برنامه تمرینی و برنامه غذایی را جدا بساز، هر کدام را با یک لینک
            منتشر کن.
          </p>
        </div>
        <div className="home__actions">
          <Link to="/app/workouts/new" className="btn btn--accent">
            <Plus size={16} strokeWidth={2} />
            برنامه تمرینی
          </Link>
          <Link to="/app/nutrition/new" className="btn btn--glass">
            <Plus size={16} strokeWidth={2} />
            برنامه غذایی
          </Link>
        </div>
      </header>

      {/* numbers, not decoration */}
      <section className="home__stats" aria-label="خلاصه">
        <div className="stat glass">
          <span className="stat__label">برنامه تمرینی</span>
          <span className="stat__value num">{fa(workouts.length)}</span>
          <span className="stat__meta num">
            {fa(totalExercises)} حرکت · {fa(totalSets)} ست
          </span>
        </div>
        <div className="stat glass">
          <span className="stat__label">برنامه غذایی</span>
          <span className="stat__value num">{fa(nutrition.length)}</span>
          <span className="stat__meta num">
            میانگین {fa(avgKcal)} کیلوکالری
          </span>
        </div>
        <div className="stat glass">
          <span className="stat__label">کل برنامه‌ها</span>
          <span className="stat__value num">{fa(plans.length)}</span>
          <span className="stat__meta">
            {user ? "روی حساب شما ذخیره می‌شود" : "همه روی همین دستگاه"}
          </span>
        </div>
      </section>

      {/* the two doors */}
      <section className="home__doors" aria-label="ساخت برنامه">
        <Link to="/app/workouts/new" className="door glass glass--sheen">
          <div className="door__top">
            <span className="door__icon door__icon--w">
              <Dumbbell size={20} strokeWidth={1.6} />
            </span>
            <div className="stack" style={{ gap: 2 }}>
              <h2 className="h3">برنامه تمرینی</h2>
              <p className="small">روز، حرکت، ست و استراحت</p>
            </div>
          </div>
          <p className="door__text">
            روزهای هفته را بچین، برای هر حرکت ست و تکرار و بار و استراحت بگذار، و
            برنامه را با یک لینک به ورزشکار بده.
          </p>
          <div className="door__foot">
            <span className="door__stat num">
              {fa(workouts.length)} برنامه · {fa(totalExercises)} حرکت
            </span>
            <span className="door__go">
              ساخت برنامه
              <ArrowLeft size={15} strokeWidth={1.8} />
            </span>
          </div>
        </Link>

        <Link to="/app/nutrition/new" className="door glass glass--sheen">
          <div className="door__top">
            <span className="door__icon door__icon--n">
              <Salad size={20} strokeWidth={1.6} />
            </span>
            <div className="stack" style={{ gap: 2 }}>
              <h2 className="h3">برنامه غذایی</h2>
              <p className="small">وعده، ماده غذایی و درشت‌مغذی</p>
            </div>
          </div>
          <p className="door__text">
            وعده‌های روز را بنویس، کالری و پروتئین و کربوهیدرات و چربی هر ماده را
            ثبت کن، و جمع روز را کنار هدف ببین.
          </p>
          <div className="door__foot">
            <span className="door__stat num">
              {fa(nutrition.length)} برنامه · میانگین {fa(avgKcal)} کیلوکالری
            </span>
            <span className="door__go">
              ساخت برنامه
              <ArrowLeft size={15} strokeWidth={1.8} />
            </span>
          </div>
        </Link>
      </section>

      <section className="home__recent" aria-label="آخرین برنامه‌ها">
        <div className="spread home__section-head">
          <h2 className="h3">آخرین برنامه‌ها</h2>
          <span className="small">
            <Share2 size={12} strokeWidth={1.8} style={{ display: "inline", verticalAlign: "-1px" }} />{" "}
            هر برنامه یک لینک عمومی دارد
          </span>
        </div>

        {recent.length === 0 ? (
          <div className="empty glass">
            <p>هنوز برنامه‌ای نساخته‌ای.</p>
            <button className="btn btn--glass btn--sm" onClick={loadSamples}>
              بارگذاری نمونه‌ها
            </button>
          </div>
        ) : (
          <div className="home__grid">
            {recent.map((p) => (
              <PlanCard key={p.id} plan={p} meta={meta(p)} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
