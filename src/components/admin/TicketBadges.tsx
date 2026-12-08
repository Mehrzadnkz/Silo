// =====================================================================
// TicketBadges.tsx
// Small, consistent labels for ticket status and priority.
// =====================================================================
import { cn } from "@/lib/utils";
import type { TicketPriority, TicketStatus } from "@/services/tickets.service";

const STATUS_CLASSES: Record<TicketStatus, string> = {
  open: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  in_progress:
    "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  close:
    "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
};

const PRIORITY_CLASSES: Record<TicketPriority, string> = {
  low: "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
  medium:
    "bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300",
  high: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300",
};

interface StatusProps {
  status: TicketStatus;
  label: string;
}

interface PriorityProps {
  priority: TicketPriority;
  label: string;
}

export function TicketStatusBadge({ status, label }: StatusProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        STATUS_CLASSES[status],
      )}
    >
      {label}
    </span>
  );
}

export function TicketPriorityBadge({ priority, label }: PriorityProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        PRIORITY_CLASSES[priority],
      )}
    >
      {label}
    </span>
  );
}
