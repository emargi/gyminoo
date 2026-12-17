import { useEffect } from "react";
import type { ReactNode } from "react";
import { X } from "lucide-react";
import "./Modal.css";

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: number;
}

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  width = 560,
}: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
      <button className="modal__scrim" onClick={onClose} aria-label="بستن" />
      <div className="modal__panel glass glass--sheen" style={{ maxWidth: width }}>
        <header className="modal__head">
          <div className="stack" style={{ gap: 2 }}>
            <h2 className="h3">{title}</h2>
            {subtitle && <p className="small">{subtitle}</p>}
          </div>
          <button className="btn btn--ghost btn--icon btn--sm" onClick={onClose} aria-label="بستن">
            <X size={17} strokeWidth={1.7} />
          </button>
        </header>
        <div className="modal__body">{children}</div>
        {footer && <footer className="modal__foot">{footer}</footer>}
      </div>
    </div>
  );
}
