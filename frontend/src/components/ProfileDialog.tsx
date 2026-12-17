import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { LogOut, Save, UserRound } from "lucide-react";
import Modal from "./Modal";
import { formatPhone, useAuth } from "../lib/auth";
import "./ProfileDialog.css";

interface Props {
  open: boolean;
  onClose: () => void;
}

/** Lets a signed-in visitor edit their name. Phone stays read-only —
    it is the login identity and changing it needs OTP, later. */
export default function ProfileDialog({ open, onClose }: Props) {
  const { user, updateProfile } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open && user) {
      setFirstName(user.firstName);
      setLastName(user.lastName);
      setError("");
    }
  }, [open, user]);

  if (!user) return null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!firstName.trim()) {
      setError("نام نمی‌تواند خالی باشد.");
      return;
    }
    setBusy(true);
    setError("");
    const res = await updateProfile({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
    });
    setBusy(false);
    if (res.ok) onClose();
    else setError(res.error);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="پروفایل"
      subtitle="اطلاعات حساب کاربری‌ات را ویرایش کن."
      width={480}
      footer={
        <>
          <button
            className="btn btn--accent"
            type="submit"
            form="profile-form"
            disabled={busy}
          >
            <Save size={16} strokeWidth={1.8} />
            {busy ? "در حال ذخیره…" : "ذخیره"}
          </button>
          <button className="btn btn--ghost" onClick={onClose}>
            بستن
          </button>
        </>
      }
    >
      <form id="profile-form" className="profile" onSubmit={submit} noValidate>
        <div className="profile__id">
          <span className="profile__avatar" aria-hidden="true">
            <UserRound size={20} strokeWidth={1.6} />
          </span>
          <div>
            <div className="profile__name">
              {user.firstName} {user.lastName}
            </div>
            <div className="profile__phone num">{formatPhone(user.phone)}</div>
          </div>
        </div>

        <div className="profile__fields">
          <label className="field">
            <span className="field__label">نام</span>
            <input
              className="input"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              maxLength={50}
              autoComplete="given-name"
            />
          </label>
          <label className="field">
            <span className="field__label">نام خانوادگی</span>
            <input
              className="input"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              maxLength={50}
              autoComplete="family-name"
            />
          </label>
        </div>

        {error && (
          <p className="profile__error" role="alert">
            {error}
          </p>
        )}

        <p className="profile__hint">
          شماره موبایل هویت ورود است و فعلاً قابل تغییر نیست.
        </p>
      </form>

      <div className="profile__signout">
        <LogOut size={15} strokeWidth={1.7} />
        برای خروج از حساب، دکمه «خروج» در نوار بالا را بزن.
      </div>
    </Modal>
  );
}