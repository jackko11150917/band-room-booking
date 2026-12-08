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
      <div className="rounded-lg border border-border bg-surface p-5 sm:p-6">
        <div className="flex items-baseline justify-between border-b border-border pb-4">
          <h2 className="text-base font-bold text-ink">預約單</h2>
          <span className="font-[family-name:var(--font-display)] text-xs font-semibold text-ink-muted">
            {ROOM_NAME}
          </span>
        </div>

        <dl className="space-y-3 border-b border-border py-4 text-sm">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-xs text-ink-muted">日期</dt>
            <dd className="text-right font-semibold text-ink tabular-nums">
              {date ? `${date}（${formatDateZh(date)}）` : "未選擇"}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-xs text-ink-muted">排練時段</dt>
            <dd className="text-right font-[family-name:var(--font-mono)] text-xs font-semibold tabular-nums">
              {effectiveSelectedSlot ? (
                <span className="text-accent-ink">
                  {effectiveSelectedSlot} –{" "}
                  {formatEndTime(effectiveSelectedSlot, duration)}
                </span>
              ) : (
                <span className="font-sans font-normal text-ink-faint">
                  請先點選開始時間
                </span>
              )}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-xs text-ink-muted">收費明細</dt>
            <dd className="text-right text-xs font-medium text-ink-secondary tabular-nums">
              HK${HOURLY_PRICE_HKD} × {duration} 小時
            </dd>
          </div>
        </dl>

        <div className="flex items-baseline justify-between py-4">
          <span className="text-xs font-semibold text-ink-secondary">
            應付總額
          </span>
          <p className="font-[family-name:var(--font-display)] text-3xl font-bold text-ink tabular-nums">
            <span className="mr-1 text-sm font-semibold text-ink-muted">
              HK$
            </span>
            {totalAmount}
          </p>
        </div>

        <div className="space-y-3">
          {error && (
            <p
              role="alert"
              className="rounded-md border border-booked-border bg-booked-soft px-3 py-2.5 text-xs leading-5 text-booked-ink"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full rounded-md bg-accent px-4 py-3 text-sm font-bold text-white transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-ink-muted"
          >
            {submitting
              ? "提交預約中..."
              : effectiveSelectedSlot
                ? `確認提交預約（HK$${totalAmount}）`
                : "請先選擇開始時間"}
          </button>

          <ol className="space-y-1.5 border-t border-border-subtle pt-3.5 text-[11px] leading-5 text-ink-muted">
            <li>1. 提交後即時為你預留時段並發出預約編號。</li>
            <li>2. 按指示經 PayMe 轉帳並於備註填寫編號。</li>
            <li>3. 管理員核實收款後將寄出確認電郵。</li>
          </ol>
        </div>
      </div>
    </aside>
  );
}
