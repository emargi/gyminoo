import type { NutritionPlan, WorkoutPlan } from "./types";
import { uid } from "./types";

/* Two worked examples so the app is never an empty room. Real
   exercises, real foods, plausible numbers. */

const iso = (daysAgo: number) =>
  new Date(Date.now() - daysAgo * 86400000).toISOString();

export const sampleWorkout = (): WorkoutPlan => ({
  id: uid(),
  kind: "workout",
  title: "قدرت پایه — دوره ۸ هفته‌ای",
  athlete: "سارا محمدی",
  goal: "قدرت",
  level: "متوسط",
  weeks: 8,
  daysPerWeek: 4,
  notes:
    "بار را هر هفته ۲٫۵ درصد افزایش بده. اگر تکرار آخر با فرم تمیز انجام نشد، همان بار هفته قبل را تکرار کن.",
  days: [
    {
      id: uid(),
      title: "روز ۱",
      focus: "پایین‌تنه — اسکوات",
      exercises: [
        {
          id: uid(),
          name: "اسکوات پشت",
          sets: 5,
          reps: "۵",
          restSec: 180,
          load: "۸۰٪ ۱RM",
          note: "عمق تا موازی، کف پا کامل روی زمین",
        },
        {
          id: uid(),
          name: "پرس رومانیایی",
          sets: 4,
          reps: "۸",
          restSec: 120,
          load: "۶۵٪ ۱RM",
          note: "لگن عقب، کمر صاف",
        },
        {
          id: uid(),
          name: "لانج با دمبل",
          sets: 3,
          reps: "۱۰ هر پا",
          restSec: 90,
          load: "۲×۱۲ کیلو",
          note: "",
        },
        {
          id: uid(),
          name: "پلانک",
          sets: 3,
          reps: "۴۵ ثانیه",
          restSec: 60,
          load: "وزن بدن",
          note: "شکم کشیده، تنفس آرام",
        },
      ],
    },
    {
      id: uid(),
      title: "روز ۲",
      focus: "بالاتنه — فشار",
      exercises: [
        {
          id: uid(),
          name: "پرس سینه هالتر",
          sets: 5,
          reps: "۵",
          restSec: 180,
          load: "۷۵٪ ۱RM",
          note: "",
        },
        {
          id: uid(),
          name: "پرس سرشانه دمبل",
          sets: 4,
          reps: "۸",
          restSec: 120,
          load: "۲×۲۰ کیلو",
          note: "",
        },
        {
          id: uid(),
          name: "دیپ پارالل",
          sets: 3,
          reps: "۸ تا ۱۰",
          restSec: 90,
          load: "وزن بدن",
          note: "اگر راحت شد، وزنه اضافه کن",
        },
        {
          id: uid(),
          name: "پشت بازو سیم‌کش",
          sets: 3,
          reps: "۱۲",
          restSec: 60,
          load: "۲۵ کیلو",
          note: "",
        },
      ],
    },
    {
      id: uid(),
      title: "روز ۳",
      focus: "بالاتنه — کشش",
      exercises: [
        {
          id: uid(),
          name: "بارفیکس",
          sets: 4,
          reps: "۶ تا ۸",
          restSec: 150,
          load: "وزن بدن",
          note: "اگر تکرار کامل نشد، از کش کمکی استفاده کن",
        },
        {
          id: uid(),
          name: "زیربغل هالتر خم",
          sets: 4,
          reps: "۸",
          restSec: 120,
          load: "۶۰ کیلو",
          note: "",
        },
        {
          id: uid(),
          name: "پارویی تک‌دست",
          sets: 3,
          reps: "۱۰ هر دست",
          restSec: 90,
          load: "۳۰ کیلو",
          note: "",
        },
        {
          id: uid(),
          name: "جلو بازو دمبل چکشی",
          sets: 3,
          reps: "۱۲",
          restSec: 60,
          load: "۲×۱۲ کیلو",
          note: "",
        },
      ],
    },
    {
      id: uid(),
      title: "روز ۴",
      focus: "پایین‌تنه — ددلیفت",
      exercises: [
        {
          id: uid(),
          name: "ددلیفت",
          sets: 4,
          reps: "۳",
          restSec: 210,
          load: "۸۵٪ ۱RM",
          note: "هر تکرار از زمین، بدون رها کردن فرم",
        },
        {
          id: uid(),
          name: "هاک اسکوات",
          sets: 4,
          reps: "۱۰",
          restSec: 120,
          load: "۱۰۰ کیلو",
          note: "",
        },
        {
          id: uid(),
          name: "ساق ایستاده",
          sets: 4,
          reps: "۱۵",
          restSec: 60,
          load: "۶۰ کیلو",
          note: "توقف یک ثانیه در بالا",
        },
      ],
    },
  ],
  createdAt: iso(9),
  updatedAt: iso(2),
});


export const sampleNutrition = (): NutritionPlan => ({
  id: uid(),
  kind: "nutrition",
  title: "کات کنترل‌شده — ۲٬۴۰۰ کیلوکالری",
  athlete: "سارا محمدی",
  goal: "کات",
  notes:
    "پروتئین را در چهار وعده پخش کن. روزهای تمرین سنگین، ۳۰ گرم کربوهیدرات قبل از تمرین اضافه کن.",
  targets: { kcal: 2400, protein: 180, carbs: 240, fat: 70 },
  meals: [
    {
      id: uid(),
      title: "صبحانه",
      time: "۰۷:۳۰",
      items: [
        { id: uid(), name: "تخم‌مرغ کامل", amount: "۳ عدد", kcal: 210, protein: 18, carbs: 1, fat: 15 },
        { id: uid(), name: "جو دوسر", amount: "۶۰ گرم خشک", kcal: 228, protein: 8, carbs: 39, fat: 4 },
        { id: uid(), name: "ماست یونانی", amount: "۱۵۰ گرم", kcal: 145, protein: 15, carbs: 6, fat: 6 },
      ],
    },
    {
      id: uid(),
      title: "ناهار",
      time: "۱۳:۰۰",
      items: [
        { id: uid(), name: "سینه مرغ گریل", amount: "۲۰۰ گرم", kcal: 330, protein: 62, carbs: 0, fat: 7 },
        { id: uid(), name: "برنج قهوه‌ای پخته", amount: "۱۸۰ گرم", kcal: 216, protein: 5, carbs: 45, fat: 2 },
        { id: uid(), name: "سالاد فصل با روغن زیتون", amount: "۱ کاسه", kcal: 160, protein: 3, carbs: 9, fat: 13 },
      ],
    },
    {
      id: uid(),
      title: "میان‌وعده",
      time: "۱۷:۰۰",
      items: [
        { id: uid(), name: "پنیر کم‌چرب", amount: "۸۰ گرم", kcal: 130, protein: 14, carbs: 2, fat: 7 },
        { id: uid(), name: "گردو", amount: "۲۰ گرم", kcal: 131, protein: 3, carbs: 3, fat: 13 },
        { id: uid(), name: "سیب", amount: "۱ عدد متوسط", kcal: 95, protein: 0, carbs: 25, fat: 0 },
      ],
    },
    {
      id: uid(),
      title: "شام",
      time: "۲۰:۳۰",
      items: [
        { id: uid(), name: "ماهی سالمون", amount: "۱۸۰ گرم", kcal: 374, protein: 39, carbs: 0, fat: 23 },
        { id: uid(), name: "سیب‌زمینی شیرین پخته", amount: "۲۰۰ گرم", kcal: 180, protein: 4, carbs: 41, fat: 0 },
        { id: uid(), name: "کلم بروکلی بخارپز", amount: "۱۵۰ گرم", kcal: 51, protein: 4, carbs: 10, fat: 1 },
      ],
    },
  ],
  createdAt: iso(6),
  updatedAt: iso(1),
});
