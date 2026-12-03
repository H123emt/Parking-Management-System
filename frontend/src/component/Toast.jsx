import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { dismissToast } from "../redux/toastSlice";

const TOAST_STYLES = {
  success: {
    container: "bg-green-50 border-green-500 text-green-900",
    icon: CheckCircle2,
    iconColor: "text-green-600",
  },
  error: {
    container: "bg-red-50 border-red-500 text-red-900",
    icon: XCircle,
    iconColor: "text-red-600",
  },
  warning: {
    container: "bg-orange-50 border-orange-500 text-orange-900",
    icon: AlertTriangle,
    iconColor: "text-orange-600",
  },
  info: {
    container: "bg-white border-orange-400 text-slate-800",
    icon: Info,
    iconColor: "text-orange-600",
  },
};

function ToastItem({ toast, onDismiss }) {
  const config = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
  const Icon = config.icon;

  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, toast.duration || 4000);
    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onDismiss]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-start gap-3 rounded-lg border-l-4 p-4 shadow-lg transition-all ${config.container}`}
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${config.iconColor}`} aria-hidden="true" />
      <p className="flex-1 text-sm font-medium">{toast.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Close notification"
        className="rounded p-0.5 text-slate-500 hover:bg-black/5 hover:text-slate-700"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export default function Toast() {
  const dispatch = useDispatch();
  const toasts = useSelector((state) => state.toast.items);

  if (!toasts.length) return null;

  return (
    <aside
      aria-label="Notifications"
      className="fixed right-4 top-4 z-50 flex w-full max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          onDismiss={(id) => dispatch(dismissToast(id))}
        />
      ))}
    </aside>
  );
}
