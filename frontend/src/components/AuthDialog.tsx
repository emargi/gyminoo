import Modal from "./Modal";
import AuthForm from "./AuthForm";
import type { AuthMode } from "./AuthForm";

interface Props {
  open: boolean;
  mode?: AuthMode;
  /** one line saying what the account unlocks, e.g. «برای انتشار برنامه» */
  reason?: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AuthDialog({
  open,
  mode = "signup",
  reason,
  onClose,
  onSuccess,
}: Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={reason ? "برای ادامه وارد شو" : "حساب جیمینو"}
      subtitle={reason}
      width={460}
    >
      <AuthForm initialMode={mode} onSuccess={onSuccess} compact />
    </Modal>
  );
}
