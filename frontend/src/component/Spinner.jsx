import { Loader2 } from "lucide-react";

export default function Spinner({ label = "Loading...", fullPage = false }) {
  const wrapperClass = fullPage
    ? "flex min-h-[50vh] items-center justify-center"
    : "flex items-center justify-center py-8";

  return (
    <div className={wrapperClass} role="status" aria-live="polite">
      <div className="flex items-center gap-2.5 text-sm font-medium text-orange-600">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        <span>{label}</span>
      </div>
    </div>
  );
}
