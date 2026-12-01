import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from "lucide-react";
import { useToast } from "../hooks/useToast";

const iconMap = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((item) => {
        const Icon = iconMap[item.type] || Info;
        return (
          <div key={item.id} className={`toast toast-${item.type}`} role="status">
            <Icon size={18} className="toast-icon" />
            <span className="toast-message">{item.message}</span>
            <button
              type="button"
              className="toast-close"
              onClick={() => removeToast(item.id)}
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
