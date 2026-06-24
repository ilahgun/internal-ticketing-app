import type { TicketPriority } from "../types";

export default function PriorityBadge({
  priority,
}: {
  priority: TicketPriority;
}) {
  const styles: Record<TicketPriority, string> = {
    LOW: "bg-slate-100 text-slate-700",
    MEDIUM: "bg-orange-100 text-orange-700",
    HIGH: "bg-red-100 text-red-700",
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[priority]}`}
    >
      {priority}
    </span>
  );
}
