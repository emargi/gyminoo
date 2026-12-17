import { Plus, Trash2, Clock } from "lucide-react";
import type { FoodItem, Meal, NutritionPlan } from "../lib/types";
import { emptyFood, emptyMeal, mealTotals } from "../lib/types";
import { fa } from "../lib/format";
import NumField from "./NumField";
import "./NutritionEditor.css";

interface Props {
  plan: NutritionPlan;
  onChange: (plan: NutritionPlan) => void;
}

export default function NutritionEditor({ plan, onChange }: Props) {
  const patchMeal = (id: string, patch: Partial<Meal>) =>
    onChange({
      ...plan,
      meals: plan.meals.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    });

  const patchFood = (mealId: string, foodId: string, patch: Partial<FoodItem>) =>
    onChange({
      ...plan,
      meals: plan.meals.map((m) =>
        m.id === mealId
          ? {
              ...m,
              items: m.items.map((f) =>
                f.id === foodId ? { ...f, ...patch } : f,
              ),
            }
          : m,
      ),
    });

  const addFood = (mealId: string) =>
    onChange({
      ...plan,
      meals: plan.meals.map((m) =>
        m.id === mealId ? { ...m, items: [...m.items, emptyFood()] } : m,
      ),
    });

  const removeFood = (mealId: string, foodId: string) =>
    onChange({
      ...plan,
      meals: plan.meals.map((m) =>
        m.id === mealId
          ? { ...m, items: m.items.filter((f) => f.id !== foodId) }
          : m,
      ),
    });

  const addMeal = () =>
    onChange({ ...plan, meals: [...plan.meals, emptyMeal(plan.meals.length + 1)] });

  const removeMeal = (id: string) =>
    onChange({ ...plan, meals: plan.meals.filter((m) => m.id !== id) });



  return (
    <div className="neditor nmeals">
      {plan.meals.map((meal) => {
        const t = mealTotals(meal);
        return (
          <section className="nmeal glass" key={meal.id}>
            <header className="nmeal__head">
              <input
                className="nmeal__title"
                value={meal.title}
                onChange={(e) => patchMeal(meal.id, { title: e.target.value })}
                aria-label="نام وعده"
              />
              <div className="nmeal__time">
                <Clock size={13} strokeWidth={1.7} />
                <input
                  className="nmeal__time-input num"
                  value={meal.time}
                  placeholder="۰۰:۰۰"
                  onChange={(e) => patchMeal(meal.id, { time: e.target.value })}
                  aria-label="ساعت وعده"
                />
              </div>
              <span className="nmeal__kcal num">{fa(t.kcal)} کیلوکالری</span>
              <button
                className="btn btn--ghost btn--icon btn--sm"
                onClick={() => removeMeal(meal.id)}
                aria-label={`حذف ${meal.title}`}
              >
                <Trash2 size={15} strokeWidth={1.7} />
              </button>
            </header>

            <div className="nmeal__table">
              <div className="nfood nfood--head" aria-hidden="true">
                <span>ماده غذایی</span>
                <span className="nfood__amount">مقدار</span>
                <span>کالری</span>
                <span>پروتئین</span>
                <span>کربوهیدرات</span>
                <span>چربی</span>
                <span />
              </div>

              {meal.items.map((f) => (
                <div className="nfood" key={f.id}>
                  <input
                    className="input nfood__name"
                    value={f.name}
                    placeholder="نام ماده غذایی"
                    onChange={(e) =>
                      patchFood(meal.id, f.id, { name: e.target.value })
                    }
                    aria-label="نام ماده غذایی"
                  />
                  <input
                    className="input nfood__amount"
                    value={f.amount}
                    placeholder="۱۰۰ گرم"
                    onChange={(e) =>
                      patchFood(meal.id, f.id, { amount: e.target.value })
                    }
                    aria-label="مقدار"
                  />
                  {(["kcal", "protein", "carbs", "fat"] as const).map((k) => (
                    <NumField
                      key={k}
                      className="nfood__num"
                      min={0}
                      value={f[k]}
                      onChange={(v) => patchFood(meal.id, f.id, { [k]: v })}
                      ariaLabel={
                        { kcal: "کالری", protein: "پروتئین", carbs: "کربوهیدرات", fat: "چربی" }[k]
                      }
                    />
                  ))}
                  <button
                    className="btn btn--ghost btn--icon btn--sm nfood__del"
                    onClick={() => removeFood(meal.id, f.id)}
                    aria-label="حذف ماده غذایی"
                  >
                    <Trash2 size={14} strokeWidth={1.7} />
                  </button>
                </div>
              ))}
            </div>

            <footer className="nmeal__foot">
              <button className="nmeal__add" onClick={() => addFood(meal.id)}>
                <Plus size={14} strokeWidth={1.8} />
                افزودن ماده غذایی
              </button>
              <span className="nmeal__macros num">
                <bdi>پ {fa(t.protein)}</bdi>
                <span className="nmeal__dot" />
                <bdi>ک {fa(t.carbs)}</bdi>
                <span className="nmeal__dot" />
                <bdi>چ {fa(t.fat)}</bdi>
              </span>
            </footer>
          </section>
        );
      })}

      <button className="nmeal__add nmeal__add--meal" onClick={addMeal}>
        <Plus size={16} strokeWidth={1.8} />
        افزودن وعده
      </button>
    </div>
  );
}
