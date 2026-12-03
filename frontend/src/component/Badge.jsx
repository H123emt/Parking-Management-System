const VARIANT_CLASSES = {
  green: "bg-green-100 text-green-800 border-green-200",
  red: "bg-red-100 text-red-800 border-red-200",
  orange: "bg-orange-100 text-orange-800 border-orange-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
};

const STATUS_TO_VARIANT = {
  approved: "green",
  active: "green",
  confirmed: "green",
  completed: "green",
  paid: "green",
  pending: "orange",
  changes_requested: "orange",
  inactive: "red",
  rejected: "red",
  suspended: "red",
  cancelled: "red",
  expired: "red",
  unpaid: "red",
  failed: "red",
};

export default function Badge({ status, variant, children }) {
  const normalized = String(status || "").toLowerCase();
  const resolvedVariant = variant || STATUS_TO_VARIANT[normalized] || "slate";
  const label = children || (status ? String(status).replace(/_/g, " ") : "");

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
        VARIANT_CLASSES[resolvedVariant] || VARIANT_CLASSES.slate
      }`}
    >
      {label}
    </span>
  );
}
