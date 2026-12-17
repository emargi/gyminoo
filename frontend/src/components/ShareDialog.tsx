import { useState } from "react";
import { Check, Copy, ExternalLink, Link2 } from "lucide-react";
import Modal from "./Modal";
import { shareUrl } from "../lib/storage";
import type { Plan } from "../lib/types";
import "./ShareDialog.css";

interface Props {
  plan: Plan | null;
  onClose: () => void;
}

export default function ShareDialog({ plan, onClose }: Props) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  if (!plan) return null;
  /* signed-in plans publish through the server and get a real
     link; guest links still carry the payload in the hash. */
  const server = plan as Plan & { __shareUrl?: string | null };
  const url = server.__shareUrl ?? shareUrl(plan);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setError("");
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setError("مرورگر اجازه کپی نداد. لینک را دستی انتخاب کن.");
    }
  };

  return (
    <Modal
      open={!!plan}
      onClose={onClose}
      title="انتشار برنامه"
      subtitle="لینک آماده است. هر کسی با این لینک برنامه را می‌بیند، بدون ثبت‌نام."
      width={600}
      footer={
        <>
          <button className="btn btn--accent" onClick={copy}>
            {copied ? (
              <Check size={16} strokeWidth={2} />
            ) : (
              <Copy size={16} strokeWidth={1.7} />
            )}
            {copied ? "کپی شد" : "کپی لینک"}
          </button>
          <a
            className="btn btn--glass"
            href={url}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={16} strokeWidth={1.7} />
            پیش‌نمایش
          </a>
          <button className="btn btn--ghost" onClick={onClose}>
            بستن
          </button>
        </>
      }
    >
      <div className="share__preview">
        <span className={`share__kind ${plan.kind === "workout" ? "is-w" : "is-n"}`}>
          {plan.kind === "workout" ? "تمرینی" : "غذایی"}
        </span>
        <span className="share__title">{plan.title}</span>
        {plan.athlete && <span className="small">{plan.athlete}</span>}
      </div>

      <label className="field">
        <span className="field__label">لینک عمومی</span>
        <div className="share__field">
          <Link2 size={16} strokeWidth={1.6} className="share__icon" />
          <input
            className="input share__input"
            value={url}
            readOnly
            dir="ltr"
            onFocus={(e) => e.currentTarget.select()}
          />
        </div>
        <span className="field__hint">
          {server.__shareUrl
            ? "لینک روی سرور ساخته شد. هر کسی با این لینک برنامه را می‌بیند."
            : "کل برنامه داخل خود لینک است؛ چیزی روی سرور ذخیره نمی‌شود."}
        </span>
      </label>

      {error && <p className="small share__error">{error}</p>}
    </Modal>
  );
}
