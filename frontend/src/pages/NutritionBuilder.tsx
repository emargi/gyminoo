import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowRight, Check, Share2, Trash2, Copy } from "lucide-react";
import { usePlans } from "../lib/store";
import { useAuth } from "../lib/auth";
import "./NutritionBuilder.css";
import { newNutritionPlan, planTotals } from "../lib/types";
import type { NutritionPlan } from "../lib/types";
import { fa } from "../lib/format";
import NutritionEditor from "../components/NutritionEditor";
import MacroRing from "../components/MacroRing";
import ShareDialog from "../components/ShareDialog";
import AuthDialog from "../components/AuthDialog";
import NumField from "../components/NumField";
import "./Builder.css";

const GOALS = ["کات", "حجم", "تثبیت وزن", "عملکرد ورزشی", "سلامت عمومی"];

export default function NutritionBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { get, upsert, remove, duplicate, publish: publishPlan } = usePlans();
  const { user } = useAuth();

  const existing = id ? get(id) : undefined;
  const [plan, setPlan] = useState<NutritionPlan>(
    existing && existing.kind === "nutrition" ? existing : newNutritionPlan(),
  );
  const [saved, setSaved] = useState(false);
  const [share, setShare] = useState<NutritionPlan | null>(null);
  const [gate, setGate] = useState<"save" | "publish" | null>(null);

  useEffect(() => {
    if (existing && existing.kind === "nutrition") setPlan(existing);
  }, [id]);

  const dirty = useMemo(
    () => JSON.stringify(plan) !== JSON.stringify(existing ?? null),
    [plan, existing],
  );

  const totals = planTotals(plan);

  const commit = () => {
    void upsert(plan).then(() => {
      setSaved(true);
      window.setTimeout(() => setSaved(false), 1800);
    });
    if (!id) navigate(`/app/nutrition/${plan.id}`, { replace: true });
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
      if (saved) setShare(saved as NutritionPlan);
    } catch (e) {
      alert(e instanceof Error ? e.message : "انتشار ممکن نشد.");
    }
  };

  const patch = (p: Partial<NutritionPlan>) => setPlan((v) => ({ ...v, ...p }));
  const patchTarget = (k: keyof NutritionPlan["targets"], v: number) =>
    setPlan((prev) => ({ ...prev, targets: { ...prev.targets, [k]: v } }));

  return (
    <div className="page builder">
      <nav className="builder__crumbs">
        <Link to="/app/nutrition" className="builder__crumb">
          <ArrowRight size={14} strokeWidth={1.8} className="icon-directional" />
          برنامه‌های غذایی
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
            <span className="chip chip--ok">غذایی</span>
            <span className="chip num">{fa(plan.meals.length)} وعده</span>
            <span className="chip num">{fa(totals.kcal)} کیلوکالری</span>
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
            <Check size={16} strokeWidth={saved ? 2.2 : 1.8} />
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
            <span className="field__label">کالری هدف</span>
            <NumField
              min={0}
              step={50}
              value={plan.targets.kcal}
              onChange={(v) => patchTarget("kcal", v)}
              ariaLabel="کالری هدف"
            />
          </label>
        </div>

        <div className="nut__targets">
          <label className="field">
            <span className="field__label">پروتئین (گرم)</span>
            <NumField
              min={0}
              value={plan.targets.protein}
              onChange={(v) => patchTarget("protein", v)}
              ariaLabel="پروتئین هدف"
            />
          </label>
          <label className="field">
            <span className="field__label">کربوهیدرات (گرم)</span>
            <NumField
              min={0}
              value={plan.targets.carbs}
              onChange={(v) => patchTarget("carbs", v)}
              ariaLabel="کربوهیدرات هدف"
            />
          </label>
          <label className="field">
            <span className="field__label">چربی (گرم)</span>
            <NumField
              min={0}
              value={plan.targets.fat}
              onChange={(v) => patchTarget("fat", v)}
              ariaLabel="چربی هدف"
            />
          </label>
        </div>

        <label className="field">
          <span className="field__label">توضیح برای ورزشکار</span>
          <textarea
            className="textarea"
            value={plan.notes}
            placeholder="تقسیم وعده‌ها، زمان‌بندی، جایگزین‌ها"
            onChange={(e) => patch({ notes: e.target.value })}
          />
        </label>
      </section>

      <section className="nut__summary">
        <div className="nut__ring glass">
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
        <div className="nut__meals">
          <NutritionEditor plan={plan} onChange={setPlan} />
        </div>
      </section>

      {id && (
        <footer className="builder__foot">
          <button
            className="btn btn--ghost btn--sm"
            onClick={() => {
              const copy = duplicate(plan.id);
              if (copy) navigate(`/app/nutrition/${copy.id}`);
            }}
          >
            <Copy size={14} strokeWidth={1.7} />
            رونوشت
          </button>
          <button
            className="btn btn--danger btn--sm"
            onClick={() => {
              void remove(plan.id);
              navigate("/app/nutrition");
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
