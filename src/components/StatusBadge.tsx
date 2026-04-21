import { cn } from "@/lib/utils";
import { STATUS_LABEL, type TripStatus } from "@/types/trip";

const colors: Record<TripStatus, string> = {
  booking: "bg-status-booking/15 text-status-booking border-status-booking/30",
  done: "bg-status-done/15 text-status-done border-status-done/30",
  cancel: "bg-status-cancel/15 text-status-cancel border-status-cancel/30",
};

export function StatusBadge({ status, className }: { status: TripStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border",
        colors[status],
        className,
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          status === "booking" && "bg-status-booking",
          status === "done" && "bg-status-done",
          status === "cancel" && "bg-status-cancel",
        )}
      />
      {STATUS_LABEL[status]}
    </span>
  );
}
