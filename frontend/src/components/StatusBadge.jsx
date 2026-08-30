const statusStyles = {
  connected: "border-emerald-200 bg-emerald-50 text-emerald-700",
  checking: "border-amber-200 bg-amber-50 text-amber-700",
  unavailable: "border-rose-200 bg-rose-50 text-rose-700",
  ready: "border-blue-200 bg-blue-50 text-blue-700",
  indexed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  processing: "border-amber-200 bg-amber-50 text-amber-700"
};

const StatusBadge = ({ children, status = "ready" }) => {
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[status]}`}>
      {children}
    </span>
  );
};

export default StatusBadge;
