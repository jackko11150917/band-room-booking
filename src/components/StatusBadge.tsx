import { getStatusMeta } from "@/lib/booking";

const TONE_STYLES = {
  pending: "border-[#F59E0B]/40 bg-[#FFFBEB] text-[#B45309]",
  confirmed: "border-[#15803D]/30 bg-[#ECFDF3] text-[#15803D]",
  rejected: "border-[#C83E2B]/30 bg-[#FEF2F2] text-[#C83E2B]",
  cancelled: "border-[#D8DCD5] bg-[#E9EBE6] text-[#5F6560]",
} as const;

const DOT_STYLES = {
  pending: "bg-[#D97706]",
  confirmed: "bg-[#15803D]",
  rejected: "bg-[#C83E2B]",
  cancelled: "bg-[#8C928D]",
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
