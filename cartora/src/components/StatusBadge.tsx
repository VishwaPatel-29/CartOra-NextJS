type StatusBadgeProps = {
  status: string;
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const styles: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-700",
    CONFIRMED: "bg-blue-100 text-blue-700",
    REJECTED: "bg-red-100 text-red-700",
    SHIPPED: "bg-indigo-100 text-indigo-700",
    DELIVERED: "bg-green-100 text-green-700",
    CANCELLED: "bg-gray-100 text-gray-700",
    RETURN_REQUESTED: "bg-orange-100 text-orange-700",
    RETURNED: "bg-purple-100 text-purple-700",
    RETURN_REJECTED: "bg-red-100 text-red-700",
    PAID: "bg-green-100 text-green-700",
    FAILED: "bg-red-100 text-red-700",
  };

  const className =
    styles[status?.toUpperCase()] || "bg-gray-100 text-gray-600";

  const label = status
    ? status.replaceAll("_", " ")
    : "UNKNOWN";

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${className}`}
    >
      {label}
    </span>
  );
}