import { getStatusMeta } from "@/lib/booking";

const TONE_STYLES = {
  pending: "border-pending-border bg-pending-soft text-pending-ink",
  confirmed: "border-available-border bg-available-soft text-available-ink",
  rejected: "border-booked-border bg-booked-soft text-booked-ink",
  cancelled: "border-border bg-surface-recessed text-ink-muted",
} as const;

const DOT_STYLES = {
  pending: "bg-pending",
  confirmed: "bg-available",
  rejected: "bg-booked",
  cancelled: "bg-ink-faint",
} as const;

export function StatusBadge({ status }: { status: string }) {
  const meta = getStatusMeta(status);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold ${TONE_STYLES[meta.tone]}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${DOT_STYLES[meta.tone]}`}
      />
      {meta.label}
    </span>
  );
}
