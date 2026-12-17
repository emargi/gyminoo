import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Dumbbell,
  LogOut,
  Salad,
  Share2,
  UserRound,
} from "lucide-react";
import Logo from "../components/Logo";
import SetPlates from "../components/SetPlates";
import ProfileDialog from "../components/ProfileDialog";
import { fullName, useAuth } from "../lib/auth";
import { fa } from "../lib/format";
import { planTotals, workoutExerciseCount, workoutVolume } from "../lib/types";
import { sampleNutrition, sampleWorkout } from "../lib/samples";
import "./Landing.css";

/* The hero preview is the real product output, built from the same
   sample plan the workspace ships with — not a mockup. */
const previewWorkout = sampleWorkout();
const previewNutrition = sampleNutrition();
const previewDay = previewWorkout.days[0];
const previewTotals = planTotals(previewNutrition);

export default function Landing() {
  const { user, signOut } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="land">
      <header className="land__bar">
        <Link to="/" className="land__brand" aria-label="جیمینو، صفحه اصلی">
          <Logo size={34} withWordmark />
        </Link>

        <nav className="land__nav" aria-label="بخش‌های صفحه">
          <button className="land__nav-link" onClick={() => scrollTo("features")}>
            امکانات
          </button>
          <button className="land__nav-link" onClick={() => scrollTo("how")}>
            چطور کار می‌کند
          </button>
        </nav>

        <div className="land__bar-actions">
          {user ? (
            <>
              <button
                className="btn btn--ghost land__profile"
                onClick={() => setProfileOpen(true)}
                title={fullName(user)}
              >
                <UserRound size={16} strokeWidth={1.7} />
                <span className="land__profile-name">
                  {user.firstName || fullName(user)}
                </span>
              </button>
              <Link to="/app" className="btn btn--accent">
                میزکار
                <ArrowLeft size={16} strokeWidth={1.9} />
              </Link>
              <button
                className="btn btn--glass land__signout"
                onClick={signOut}
                title="خروج از حساب"
              >
                <LogOut size={16} strokeWidth={1.7} />
                خروج
              </button>
            </>
          ) : (
            <>
              <Link to="/login?mode=signin" className="btn btn--ghost">
                ورود
              </Link>
              <Link to="/app" className="btn btn--accent">
                ورود به میزکار
                <ArrowLeft size={16} strokeWidth={1.9} />
              </Link>
            </>
          )}
        </div>
      </header>

      <ProfileDialog open={profileOpen} onClose={() => setProfileOpen(false)} />

      <main className="land__main">
        {/* ---------------- hero ---------------- */}
        <section className="hero">
          <div className="hero__copy">
            <p className="hero__eyebrow">برنامه تمرینی و برنامه غذایی</p>
            <h1 className="hero__title">
              برنامه را دقیق بساز،{" "}
              <br />
              با یک لینک به ورزشکارت بده
            </h1>
            <p className="hero__lead">
              روزها، حرکت‌ها، ست و تکرار و بار را بنویس؛ وعده‌ها و درشت‌مغذی‌ها
              را جدا بچین. هر برنامه یک لینک عمومی دارد که ورزشکار بدون ثبت‌نام
              می‌بیند.
            </p>

            <div className="hero__actions">
              <Link to="/app" className="btn btn--accent btn--lg">
                ورود به میزکار
                <ArrowLeft size={17} strokeWidth={1.9} />
              </Link>
              {user ? (
                <button
                  className="btn btn--glass btn--lg"
                  onClick={() => setProfileOpen(true)}
                >
                  <UserRound size={17} strokeWidth={1.7} />
                  پروفایل من
                </button>
              ) : (
                <Link to="/login?mode=signup" className="btn btn--glass btn--lg">
                  ساخت حساب
                </Link>
              )}
            </div>

            <p className="hero__note">
              {user ? (
                <>
                  به حساب <strong>{fullName(user)}</strong> وارد هستی. برنامه‌ها
                  روی حساب خودت ذخیره می‌شوند.
                </>
              ) : (
                <>ساخت برنامه بدون حساب باز است. برای ذخیره و انتشار، با شماره موبایل وارد شو.</>
              )}
            </p>
          </div>

          {/* the one bright moment: a real plan, as the athlete receives it */}
          <div className="hero__stage" aria-hidden="true">
            <div className="sheet glass">
              <div className="sheet__head">
                <span className="chip chip--brand">
                  <Dumbbell size={13} strokeWidth={1.7} />
                  برنامه تمرینی
                </span>
                <span className="sheet__meta num">
                  {fa(previewWorkout.days.length)} روز ·{" "}
                  {fa(workoutExerciseCount(previewWorkout))} حرکت ·{" "}
                  {fa(workoutVolume(previewWorkout))} ست
                </span>
              </div>

              <h2 className="sheet__title">{previewWorkout.title}</h2>
              <p className="sheet__sub">
                {previewWorkout.athlete} · {previewDay.focus}
              </p>

              <div className="sheet__rows">
                {previewDay.exercises.slice(0, 3).map((ex) => (
                  <div className="sheet__row" key={ex.id}>
                    <div className="sheet__row-main">
                      <span className="sheet__ex">{ex.name}</span>
                      <span className="sheet__load">{ex.load}</span>
                    </div>
                    <SetPlates done={0} total={ex.sets} size="sm" />
                    <span className="sheet__reps num">{ex.reps}</span>
                  </div>
                ))}
              </div>

              <div className="sheet__foot">
                <span className="dot" />
                <span className="sheet__foot-text">لینک عمومی آماده است</span>
                <span className="sheet__foot-path num" dir="ltr">
                  /p#…
                </span>
              </div>
            </div>

            <div className="float glass">
              <div className="float__dial">
                <MiniRing
                  kcal={previewTotals.kcal}
                  target={previewNutrition.targets.kcal}
                  protein={previewTotals.protein}
                  carbs={previewTotals.carbs}
                  fat={previewTotals.fat}
                />
                <div className="float__center">
                  <span className="float__kcal num">{fa(previewTotals.kcal)}</span>
                  <span className="float__unit">کیلوکالری</span>
                </div>
              </div>
              <div className="float__info">
                <span className="float__kind">
                  <Salad size={13} strokeWidth={1.7} />
                  برنامه غذایی
                </span>
                <span className="float__title">{previewNutrition.title}</span>
                <span className="float__macros num">
                  پ {fa(previewTotals.protein)} · ک {fa(previewTotals.carbs)} · چ{" "}
                  {fa(previewTotals.fat)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- two tools ---------------- */}
        <section className="land__section" id="features">
          <header className="land__section-head">
            <h2 className="h2">دو ابزار جدا، یک لینک برای هر کدام</h2>
            <p className="lead">
              برنامه تمرینی و برنامه غذایی از هم جدا ساخته می‌شوند. لازم نیست
              یکی به دیگری وابسته باشد.
            </p>
          </header>

          <div className="tools">
            <article className="tool glass">
              <span className="tool__icon tool__icon--w">
                <Dumbbell size={20} strokeWidth={1.6} />
              </span>
              <h3 className="h3">ساخت برنامه تمرینی</h3>
              <p className="tool__text">
                روزهای هفته را بچین و برای هر حرکت ست، تکرار، بار و استراحت
                بگذار. جمع ست‌های هفته را همان‌جا می‌بینی.
              </p>
              <ul className="tool__list">
                <li>
                  <Check size={14} strokeWidth={2} />
                  روزهای تمرین با تمرکز هر روز
                </li>
                <li>
                  <Check size={14} strokeWidth={2} />
                  ست، تکرار، بار و استراحت برای هر حرکت
                </li>
                <li>
                  <Check size={14} strokeWidth={2} />
                  توضیح مربی برای اجرای درست
                </li>
              </ul>
            </article>

            <article className="tool glass">
              <span className="tool__icon tool__icon--n">
                <Salad size={20} strokeWidth={1.6} />
              </span>
              <h3 className="h3">ساخت برنامه غذایی</h3>
              <p className="tool__text">
                وعده‌های روز را بنویس و کالری، پروتئین، کربوهیدرات و چربی هر
                ماده غذایی را ثبت کن. جمع روز را کنار هدف ببین.
              </p>
              <ul className="tool__list">
                <li>
                  <Check size={14} strokeWidth={2} />
                  وعده‌ها با زمان و جمع کالری
                </li>
                <li>
                  <Check size={14} strokeWidth={2} />
                  درشت‌مغذی هر ماده غذایی
                </li>
                <li>
                  <Check size={14} strokeWidth={2} />
                  حلقه کالری در برابر هدف روز
                </li>
              </ul>
            </article>
          </div>
        </section>

        {/* ---------------- how it works ---------------- */}
        <section className="land__section" id="how">
          <header className="land__section-head">
            <h2 className="h2">چطور کار می‌کند</h2>
          </header>

          <ol className="steps">
            <li className="step">
              <span className="step__num num">۱</span>
              <h3 className="step__title">بساز</h3>
              <p className="step__text">
                بدون ثبت‌نام وارد میزکار شو و برنامه تمرینی یا غذایی‌ات را
                بساز.
              </p>
            </li>
            <li className="step">
              <span className="step__num num">۲</span>
              <h3 className="step__title">ذخیره کن</h3>
              <p className="step__text">
                با شماره موبایل و کد تأیید وارد شو تا برنامه‌ها روی حسابت
                بمانند.
              </p>
            </li>
            <li className="step">
              <span className="step__num num">۳</span>
              <h3 className="step__title">منتشر کن</h3>
              <p className="step__text">
                یک لینک عمومی می‌گیری. ورزشکار بدون ثبت‌نام برنامه را می‌بیند و
                می‌تواند چاپش کند.
              </p>
            </li>
          </ol>
        </section>

        {/* ---------------- cta ---------------- */}
        <section className="land__cta glass glass--sheen">
          <div className="land__cta-copy">
            <h2 className="h2">
              {user ? "برنامه بعدی‌ات را بساز" : "برنامه بعدی‌ات را همین حالا بساز"}
            </h2>
            <p className="small">
              {user
                ? "با حساب خودت وارد میزکار شو؛ برنامه‌هایت ذخیره و منتشر می‌شوند."
                : "میزکار بدون حساب هم باز است. هر وقت خواستی ذخیره یا منتشر کنی، وارد شو."}
            </p>
          </div>
          <div className="land__cta-actions">
            <Link to="/app" className="btn btn--accent btn--lg">
              ورود به میزکار
              <ArrowLeft size={17} strokeWidth={1.9} />
            </Link>
            {user ? (
              <button
                className="btn btn--glass btn--lg"
                onClick={() => setProfileOpen(true)}
              >
                <UserRound size={17} strokeWidth={1.7} />
                پروفایل من
              </button>
            ) : (
              <Link to="/login?mode=signup" className="btn btn--glass btn--lg">
                ساخت حساب
              </Link>
            )}
          </div>
        </section>
      </main>

      <footer className="land__foot">
        <div className="land__foot-brand">
          <Logo size={26} withWordmark />
          <span className="small">ساخت و انتشار برنامه تمرینی و غذایی</span>
        </div>
        <div className="land__foot-links">
          {user ? (
            <>
              <button
                className="land__foot-link"
                onClick={() => setProfileOpen(true)}
              >
                <UserRound size={14} strokeWidth={1.7} />
                پروفایل
              </button>
              <button className="land__foot-link" onClick={signOut}>
                <LogOut size={14} strokeWidth={1.7} />
                خروج از حساب
              </button>
            </>
          ) : (
            <>
              <Link to="/login?mode=signin" className="land__foot-link">
                <UserRound size={14} strokeWidth={1.7} />
                ورود
              </Link>
              <Link to="/login?mode=signup" className="land__foot-link">
                ثبت نام
              </Link>
            </>
          )}
          <span className="land__foot-link">
            <Share2 size={14} strokeWidth={1.7} />
            لینک عمومی
          </span>
        </div>
      </footer>
    </div>
  );
}

/* A compact version of the macro ring for the hero card. Same three
   colours and the same numbers as the nutrition builder. */
function MiniRing({
  kcal,
  target,
  protein,
  carbs,
  fat,
}: {
  kcal: number;
  target: number;
  protein: number;
  carbs: number;
  fat: number;
}) {
  const R = 34;
  const C = 2 * Math.PI * R;
  const pCal = protein * 4;
  const cCal = carbs * 4;
  const fCal = fat * 9;
  const macroCal = pCal + cCal + fCal;
  const fill = Math.min(1, target > 0 ? kcal / target : 0);
  const share = (v: number) => (macroCal > 0 ? v / macroCal : 0);
  const gap = 2;

  const seg = (value: number, offsetShare: number) => {
    const len = Math.max(0, share(value) * C * fill - gap);
    return { dash: `${len} ${C - len}`, offset: -offsetShare * C * fill };
  };

  const sP = seg(pCal, 0);
  const sC = seg(cCal, share(pCal));
  const sF = seg(fCal, share(pCal) + share(cCal));

  return (
    <svg viewBox="0 0 88 88" className="miniring">
      <defs>
        <linearGradient id="mr-p" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffa27c" />
          <stop offset="1" stopColor="#ff7a45" />
        </linearGradient>
        <linearGradient id="mr-c" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7fe3b4" />
          <stop offset="1" stopColor="#2fd08a" />
        </linearGradient>
        <linearGradient id="mr-f" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a894ff" />
          <stop offset="1" stopColor="#7c5cff" />
        </linearGradient>
      </defs>
      <circle cx="44" cy="44" r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
      <g transform="rotate(-90 44 44)" strokeLinecap="round">
        <circle cx="44" cy="44" r={R} fill="none" stroke="url(#mr-p)" strokeWidth="8" strokeDasharray={sP.dash} strokeDashoffset={sP.offset} />
        <circle cx="44" cy="44" r={R} fill="none" stroke="url(#mr-c)" strokeWidth="8" strokeDasharray={sC.dash} strokeDashoffset={sC.offset} />
        <circle cx="44" cy="44" r={R} fill="none" stroke="url(#mr-f)" strokeWidth="8" strokeDasharray={sF.dash} strokeDashoffset={sF.offset} />
      </g>
    </svg>
  );
}
