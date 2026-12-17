export type PlanKind = "workout" | "nutrition";

export type Level = "مبتدی" | "متوسط" | "پیشرفته";

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  restSec: number;
  load: string;
  note: string;
}

export interface WorkoutDay {
  id: string;
  title: string;
  focus: string;
  exercises: Exercise[];
}

export interface WorkoutPlan {
  id: string;
  kind: "workout";
  title: string;
  athlete: string;
  goal: string;
  level: Level;
  weeks: number;
  daysPerWeek: number;
  notes: string;
  days: WorkoutDay[];
  createdAt: string;
  updatedAt: string;
}

export interface FoodItem {
  id: string;
  name: string;
  amount: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Meal {
  id: string;
  title: string;
  time: string;
  items: FoodItem[];
}

export interface NutritionPlan {
  id: string;
  kind: "nutrition";
  title: string;
  athlete: string;
  goal: string;
  notes: string;
  targets: {
    kcal: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  meals: Meal[];
  createdAt: string;
  updatedAt: string;
}

export type Plan = WorkoutPlan | NutritionPlan;

export const uid = (): string =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const emptyExercise = (): Exercise => ({
  id: uid(),
  name: "",
  sets: 3,
  reps: "10",
  restSec: 90,
  load: "",
  note: "",
});

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const faDigit = (n: number) =>
  String(n).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);

export const emptyDay = (index: number): WorkoutDay => ({
  id: uid(),
  title: `روز ${faDigit(index)}`,
  focus: "",
  exercises: [emptyExercise()],
});

export const emptyFood = (): FoodItem => ({
  id: uid(),
  name: "",
  amount: "100 گرم",
  kcal: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
});

export const emptyMeal = (index: number): Meal => ({
  id: uid(),
  title: `وعده ${faDigit(index)}`,
  time: "",
  items: [emptyFood()],
});

export const newWorkoutPlan = (): WorkoutPlan => {
  const now = new Date().toISOString();
  return {
    id: uid(),
    kind: "workout",
    title: "برنامه تمرینی تازه",
    athlete: "",
    goal: "هایپرتروفی",
    level: "متوسط",
    weeks: 8,
    daysPerWeek: 4,
    notes: "",
    days: [emptyDay(1), emptyDay(2)],
    createdAt: now,
    updatedAt: now,
  };
};

export const newNutritionPlan = (): NutritionPlan => {
  const now = new Date().toISOString();
  return {
    id: uid(),
    kind: "nutrition",
    title: "برنامه غذایی تازه",
    athlete: "",
    goal: "کات",
    notes: "",
    targets: { kcal: 2400, protein: 180, carbs: 240, fat: 70 },
    meals: [emptyMeal(1), emptyMeal(2)],
    createdAt: now,
    updatedAt: now,
  };
};

/* ---------- derived numbers ---------- */

export const mealTotals = (meal: Meal) =>
  meal.items.reduce(
    (acc, f) => ({
      kcal: acc.kcal + (Number(f.kcal) || 0),
      protein: acc.protein + (Number(f.protein) || 0),
      carbs: acc.carbs + (Number(f.carbs) || 0),
      fat: acc.fat + (Number(f.fat) || 0),
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );

export const planTotals = (plan: NutritionPlan) =>
  plan.meals.reduce(
    (acc, m) => {
      const t = mealTotals(m);
      return {
        kcal: acc.kcal + t.kcal,
        protein: acc.protein + t.protein,
        carbs: acc.carbs + t.carbs,
        fat: acc.fat + t.fat,
      };
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );

export const workoutVolume = (plan: WorkoutPlan) =>
  plan.days.reduce(
    (acc, d) =>
      acc + d.exercises.reduce((s, e) => s + (Number(e.sets) || 0), 0),
    0,
  );

export const workoutExerciseCount = (plan: WorkoutPlan) =>
  plan.days.reduce((acc, d) => acc + d.exercises.length, 0);
