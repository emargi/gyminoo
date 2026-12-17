import { Link } from "react-router-dom";
import { Dumbbell, Salad, ArrowLeft } from "lucide-react";
import type { Plan } from "../lib/types";
import { faRelative } from "../lib/format";
import "./PlanCard.css";

interface Props {
  plan: Plan;
  meta: string;
  to?: string;
}

export default function PlanCard({ plan, meta, to }: Props) {
  const isWorkout = plan.kind === "workout";
  const target = to ?? `/app/${isWorkout ? "workouts" : "nutrition"}/${plan.id}`;

  return (
    <Link to={target} className="pcard glass">
      <div className="pcard__top">
        <span className={`pcard__badge ${isWorkout ? "is-w" : "is-n"}`}>
          {isWorkout ? (
            <Dumbbell size={13} strokeWidth={1.7} />
          ) : (
            <Salad size={13} strokeWidth={1.7} />
          )}
          {isWorkout ? "تمرینی" : "غذایی"}
        </span>
        <span className="pcard__time small">{faRelative(plan.updatedAt)}</span>
      </div>

      <h3 className="pcard__title">{plan.title}</h3>

      <p className="pcard__meta">
        {plan.athlete ? <span>{plan.athlete}</span> : <span>بدون ورزشکار</span>}
        <span className="pcard__sep" aria-hidden="true" />
        <span>{plan.goal}</span>
      </p>

      <div className="pcard__foot">
        <span className="pcard__stat num">{meta}</span>
        <ArrowLeft size={15} strokeWidth={1.7} className="pcard__arrow" />
      </div>
    </Link>
  );
}
