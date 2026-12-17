import { useState } from "react";
import { Plus, Trash2, GripVertical } from "lucide-react";
import type { Exercise, WorkoutDay } from "../lib/types";
import { emptyExercise } from "../lib/types";
import { fa, faRest } from "../lib/format";
import SetPlates from "./SetPlates";
import NumField from "./NumField";
import "./WorkoutEditor.css";

interface Props {
  days: WorkoutDay[];
  onChange: (days: WorkoutDay[]) => void;
}

export default function WorkoutEditor({ days, onChange }: Props) {
  const [openDay, setOpenDay] = useState<string | null>(
    days[0]?.id ?? null,
  );

  const patchDay = (id: string, patch: Partial<WorkoutDay>) =>
    onChange(days.map((d) => (d.id === id ? { ...d, ...patch } : d)));

  const patchExercise = (
    dayId: string,
    exId: string,
    patch: Partial<Exercise>,
  ) =>
    onChange(
      days.map((d) =>
        d.id === dayId
          ? {
              ...d,
              exercises: d.exercises.map((e) =>
                e.id === exId ? { ...e, ...patch } : e,
              ),
            }
          : d,
      ),
    );

  const addExercise = (dayId: string) =>
    onChange(
      days.map((d) =>
        d.id === dayId ? { ...d, exercises: [...d.exercises, emptyExercise()] } : d,
      ),
    );

  const removeExercise = (dayId: string, exId: string) =>
    onChange(
      days.map((d) =>
        d.id === dayId
          ? { ...d, exercises: d.exercises.filter((e) => e.id !== exId) }
          : d,
      ),
    );

  const addDay = () => {
    const day: WorkoutDay = {
      id: Math.random().toString(36).slice(2, 10),
      title: `روز ${days.length + 1}`,
      focus: "",
      exercises: [emptyExercise()],
    };
    onChange([...days, day]);
    setOpenDay(day.id);
  };

  const removeDay = (id: string) => onChange(days.filter((d) => d.id !== id));

  return (
    <div className="weditor">
      {days.map((day, di) => {
        const isOpen = openDay === day.id;
        const sets = day.exercises.reduce((s, e) => s + (Number(e.sets) || 0), 0);

        return (
          <section
            key={day.id}
            className={`wday glass ${isOpen ? "is-open" : ""}`}
          >
            <header className="wday__head">
              <button
                className="wday__toggle"
                onClick={() => setOpenDay(isOpen ? null : day.id)}
                aria-expanded={isOpen}
              >
                <span className="wday__index num">{fa(di + 1)}</span>
                <span className="wday__names">
                  <input
                    className="wday__title"
                    value={day.title}
                    onChange={(e) => patchDay(day.id, { title: e.target.value })}
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`نام روز ${fa(di + 1)}`}
                  />
                  <input
                    className="wday__focus"
                    value={day.focus}
                    placeholder="عضله هدف یا تمرکز روز"
                    onChange={(e) => patchDay(day.id, { focus: e.target.value })}
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`تمرکز روز ${fa(di + 1)}`}
                  />
                </span>
                <span className="wday__count num">
                  {fa(day.exercises.length)} حرکت · {fa(sets)} ست
                </span>
              </button>
              <button
                className="btn btn--ghost btn--icon btn--sm"
                onClick={() => removeDay(day.id)}
                aria-label={`حذف ${day.title}`}
                title="حذف روز"
              >
                <Trash2 size={15} strokeWidth={1.7} />
              </button>
            </header>

            {isOpen && (
              <div className="wday__body">
                <div className="wex wex--head" aria-hidden="true">
                  <span />
                  <span>حرکت</span>
                  <span>ست</span>
                  <span>تکرار</span>
                  <span>بار</span>
                  <span>استراحت</span>
                  <span />
                </div>

                {day.exercises.map((ex) => (
                  <div className="wex" key={ex.id}>
                    <GripVertical
                      size={14}
                      strokeWidth={1.6}
                      className="wex__grip"
                      aria-hidden="true"
                    />
                    <input
                      className="input wex__name"
                      value={ex.name}
                      placeholder="نام حرکت"
                      onChange={(e) =>
                        patchExercise(day.id, ex.id, { name: e.target.value })
                      }
                      aria-label="نام حرکت"
                    />
                    <label className="wex__cell">
                      <span className="wex__tag">ست</span>
                      <NumField
                        className="wex__num"
                        min={1}
                        max={20}
                        value={ex.sets}
                        onChange={(v) => patchExercise(day.id, ex.id, { sets: v })}
                        ariaLabel="تعداد ست"
                      />
                    </label>
                    <label className="wex__cell">
                      <span className="wex__tag">تکرار</span>
                      <input
                        className="input wex__reps"
                        value={ex.reps}
                        placeholder="۱۰"
                        onChange={(e) =>
                          patchExercise(day.id, ex.id, { reps: e.target.value })
                        }
                        aria-label="تکرار"
                      />
                    </label>
                    <label className="wex__cell">
                      <span className="wex__tag">بار</span>
                      <input
                        className="input wex__load"
                        value={ex.load}
                        placeholder="۶۰ کیلو"
                        onChange={(e) =>
                          patchExercise(day.id, ex.id, { load: e.target.value })
                        }
                        aria-label="بار"
                      />
                    </label>
                    <label className="wex__cell">
                      <span className="wex__tag">استراحت</span>
                      <NumField
                        className="wex__num"
                        min={0}
                        step={15}
                        value={ex.restSec}
                        onChange={(v) => patchExercise(day.id, ex.id, { restSec: v })}
                        ariaLabel="استراحت به ثانیه"
                        title={faRest(ex.restSec)}
                      />
                    </label>
                    <button
                      className="btn btn--ghost btn--icon btn--sm wex__del"
                      onClick={() => removeExercise(day.id, ex.id)}
                      aria-label="حذف حرکت"
                    >
                      <Trash2 size={14} strokeWidth={1.7} />
                    </button>

                    <div className="wex__sub">
                      <SetPlates done={0} total={Number(ex.sets) || 0} size="sm" />
                      <input
                        className="input wex__note"
                        value={ex.note}
                        placeholder="نکته اجرایی"
                        onChange={(e) =>
                          patchExercise(day.id, ex.id, { note: e.target.value })
                        }
                        aria-label="نکته اجرایی"
                      />
                    </div>
                  </div>
                ))}

                <button
                  className="wday__add"
                  onClick={() => addExercise(day.id)}
                >
                  <Plus size={15} strokeWidth={1.8} />
                  افزودن حرکت
                </button>
              </div>
            )}
          </section>
        );
      })}

      <button className="wday__add wday__add--day" onClick={addDay}>
        <Plus size={16} strokeWidth={1.8} />
        افزودن روز تمرین
      </button>
    </div>
  );
}
