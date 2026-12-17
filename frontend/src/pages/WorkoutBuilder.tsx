import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowRight, Check, Share2, Trash2, Copy } from "lucide-react";
import { usePlans } from "../lib/store";
import { useAuth } from "../lib/auth";
import { newWorkoutPlan } from "../lib/types";
import type { WorkoutPlan } from "../lib/types";
import { fa } from "../lib/format";
import { workoutExerciseCount, workoutVolume } from "../lib/types";
import WorkoutEditor from "../components/WorkoutEditor";
import ShareDialog from "../components/ShareDialog";
import AuthDialog from "../components/AuthDialog";
import NumField from "../components/NumField";
import "./Builder.css";

const GOALS = ["قدرت", "هایپرتروفی", "چربی‌سوزی", "استقامت", "آمادگی عمومی"];
const LEVELS = ["مبتدی", "متوسط", "پیشرفته"] as const;

export default function WorkoutBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { get, upsert, remove, duplicate, publish: publishPlan } = usePlans();
  const { user } = useAuth();

  const existing = id ? get(id) : undefined;
  const [plan, setPlan] = useState<WorkoutPlan>(
    existing && existing.kind === "workout" ? existing : newWorkoutPlan(),
  );
  const [saved, setSaved] = useState(false);
  const [share, setShare] = useState<WorkoutPlan | null>(null);
  const [gate, setGate] = useState<"save" | "publish" | null>(null);

  useEffect(() => {
    if (existing && existing.kind === "workout") setPlan(existing);
  }, [id]);

  const dirty = useMemo(
    () => JSON.stringify(plan) !== JSON.stringify(existing ?? null),
    [plan, existing],
  );

  const commit = () => {
    void upsert(plan).then(() => {
      setSaved(true);
      window.setTimeout(() => setSaved(false), 1800);
    });
    if (!id) navigate(`/app/workouts/${plan.id}`, { replace: true });
  };

  const save = () => {
    if (!user) {
      setGate("save");
      return;
    }
    commit();
  };

  const publish = async () => {
    if (!user) {
      setGate("publish");
      return;
    }
    try {
      const saved = await publishPlan(plan);
      if (saved) setShare(saved as WorkoutPlan);
    } catch (e) {
      alert(e instanceof Error ? e.message : "انتشار ممکن نشد.");
    }
  };

  const patch = (p: Partial<WorkoutPlan>) => setPlan((v) => ({ ...v, ...p }));

  return (
    <div className="page builder">
      <nav className="builder__crumbs">
        <Link to="/app/workouts" className="builder__crumb">
          <ArrowRight size={14} strokeWidth={1.8} className="icon-directional" />
          برنامه‌های تمرینی
        </Link>
        <span className="builder__crumb-sep">/</span>
        <span className="builder__crumb is-current">
          {id ? "ویرایش" : "برنامه تازه"}
        </span>
      </nav>

      <header className="builder__head">
        <div className="stack grow" style={{ gap: 12 }}>
          <input
            className="builder__title"
            value={plan.title}
            onChange={(e) => patch({ title: e.target.value })}
            aria-label="عنوان برنامه"
            placeholder="عنوان برنامه"
          />
          <div className="builder__facts">
            <span className="chip chip--brand">تمرینی</span>
            <span className="chip num">{fa(plan.days.length)} روز</span>
            <span className="chip num">
              {fa(workoutExerciseCount(plan))} حرکت
            </span>
            <span className="chip num">{fa(workoutVolume(plan))} ست</span>
          </div>
        </div>

        <div className="builder__actions">
          <button
            className="btn btn--glass"
            onClick={publish}
            disabled={!plan.title.trim()}
          >
            <Share2 size={16} strokeWidth={1.7} />
            انتشار
          </button>
          <button
            className="btn btn--accent"
            onClick={save}
            disabled={!dirty && !!id}
          >
            {saved ? (
              <Check size={16} strokeWidth={2.2} />
            ) : (
              <Check size={16} strokeWidth={1.8} />
            )}
            {saved ? "ذخیره شد" : "ذخیره"}
          </button>
        </div>
      </header>

      <section className="builder__meta glass">
        <div className="builder__fields">
          <label className="field">
            <span className="field__label">ورزشکار</span>
            <input
              className="input"
              value={plan.athlete}
              placeholder="نام ورزشکار"
              onChange={(e) => patch({ athlete: e.target.value })}
            />
          </label>
          <label className="field">
            <span className="field__label">هدف</span>
            <select
              className="select"
              value={plan.goal}
              onChange={(e) => patch({ goal: e.target.value })}
            >
              {GOALS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field__label">سطح</span>
            <select
              className="select"
              value={plan.level}
              onChange={(e) =>
                patch({ level: e.target.value as WorkoutPlan["level"] })
              }
            >
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field__label">مدت (هفته)</span>
            <NumField
              min={1}
              max={52}
              value={plan.weeks}
              onChange={(v) => patch({ weeks: v })}
              ariaLabel="مدت به هفته"
            />
          </label>
        </div>

        <label className="field">
          <span className="field__label">توضیح برای ورزشکار</span>
          <textarea
            className="textarea"
            value={plan.notes}
            placeholder="نکته‌های اجرایی، نحوه افزایش بار، هشدارها"
            onChange={(e) => patch({ notes: e.target.value })}
          />
        </label>
      </section>

      <WorkoutEditor days={plan.days} onChange={(days) => patch({ days })} />

      {id && (
        <footer className="builder__foot">
          <button
            className="btn btn--ghost btn--sm"
            onClick={() => {
              const copy = duplicate(plan.id);
              if (copy) navigate(`/app/workouts/${copy.id}`);
            }}
          >
            <Copy size={14} strokeWidth={1.7} />
            رونوشت
          </button>
          <button
            className="btn btn--danger btn--sm"
            onClick={() => {
              void remove(plan.id);
              navigate("/app/workouts");
            }}
          >
            <Trash2 size={14} strokeWidth={1.7} />
            حذف برنامه
          </button>
        </footer>
      )}

      <ShareDialog plan={share} onClose={() => setShare(null)} />

      <AuthDialog
        open={gate !== null}
        mode="signup"
        reason={
          gate === "publish"
            ? "برای انتشار برنامه، اول وارد شو یا حساب بساز."
            : "برای ذخیره برنامه، اول وارد شو یا حساب بساز."
        }
        onClose={() => setGate(null)}
        onSuccess={() => {
          const action = gate;
          setGate(null);
          if (action === "publish") setShare(plan);
          else commit();
        }}
      />
    </div>
  );
}
