"use client";

import {
  formatDateZh,
  formatEndTime,
  HOURLY_PRICE_HKD,
  ROOM_NAME,
} from "@/lib/booking";

type BookingSummaryTicketProps = {
  date: string;
  duration: number;
  effectiveSelectedSlot: string | null;
  totalAmount: number;
  error: string;
  canSubmit: boolean;
  submitting: boolean;
};

export function BookingSummaryTicket({
  date,
  duration,
  effectiveSelectedSlot,
  totalAmount,
  error,
  canSubmit,
  submitting,
}: BookingSummaryTicketProps) {
  return (
    <aside className="lg:sticky lg:top-20">
      <div className="rounded-lg border border-[#D8DCD5] bg-white p-5 sm:p-6">
        <div className="flex items-baseline justify-between border-b border-[#D8DCD5] pb-4">
          <h2 className="text-base font-bold text-[#141615]">預約單</h2>
          <span className="font-[family-name:var(--font-display)] text-xs font-semibold text-[#5F6560]">
            {ROOM_NAME}
          </span>
        </div>

        <dl className="space-y-3 border-b border-[#D8DCD5] py-4 text-sm">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-xs text-[#5F6560]">日期</dt>
            <dd className="text-right font-semibold text-[#141615] tabular-nums">
              {date ? `${date}（${formatDateZh(date)}）` : "未選擇"}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-xs text-[#5F6560]">排練時段</dt>
            <dd className="text-right font-[family-name:var(--font-mono)] text-xs font-semibold tabular-nums">
              {effectiveSelectedSlot ? (
                <span className="text-[#1D4ED8]">
                  {effectiveSelectedSlot} –{" "}
                  {formatEndTime(effectiveSelectedSlot, duration)}
                </span>
              ) : (
                <span className="font-sans font-normal text-[#8C928D]">
                  請先點選開始時間
                </span>
              )}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-xs text-[#5F6560]">收費明細</dt>
            <dd className="text-right text-xs font-medium text-[#4E534F] tabular-nums">
              HK${HOURLY_PRICE_HKD} × {duration} 小時
            </dd>
          </div>
        </dl>

        <div className="flex items-baseline justify-between py-4">
          <span className="text-xs font-semibold text-[#4E534F]">應付總額</span>
          <p className="font-[family-name:var(--font-display)] text-3xl font-bold text-[#141615] tabular-nums">
            <span className="mr-1 text-sm font-semibold text-[#5F6560]">
              HK$
            </span>
            {totalAmount}
          </p>
        </div>

        <div className="space-y-3">
          {error && (
            <p
              role="alert"
              className="rounded-md border border-[#C83E2B]/35 bg-[#FEF2F2] px-3 py-2.5 text-xs leading-5 text-[#991B1B]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full rounded-md bg-[#1D4ED8] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:bg-[#C6CBC2] disabled:text-white/80"
          >
            {submitting
              ? "提交預約中..."
              : effectiveSelectedSlot
                ? `確認提交預約（HK$${totalAmount}）`
                : "請先選擇開始時間"}
          </button>

          <ol className="space-y-1.5 border-t border-[#E9EBE6] pt-3.5 text-[11px] leading-5 text-[#5F6560]">
            <li>1. 提交後即時為你預留時段並發出預約編號。</li>
            <li>2. 按指示經 PayMe 轉帳並於備註填寫編號。</li>
            <li>3. 管理員核實收款後將寄出確認電郵。</li>
          </ol>
        </div>
      </div>
    </aside>
  );
}
