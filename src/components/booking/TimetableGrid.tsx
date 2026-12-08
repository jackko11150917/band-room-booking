"use client";

import {
  addDaysToDateString,
  formatTimeRange,
  isSlotInSelectedRange,
  SLOTS,
  type SlotState,
  timeToMinutes,
} from "@/lib/booking";

export type VisibleSlotGroup = {
  label: string;
  range: string;
  shortRange: string;
  visibleSlots: string[];
};

type TimetableGridProps = {
  date: string;
  todayHk: string;
  duration: number;
  loadingAvailability: boolean;
  availabilityError: string;
  availableSlotCount: number;
  slotStates: Map<string, SlotState>;
  nonPastGroups: VisibleSlotGroup[];
  effectivePeriod: string;
  visibleSlots: string[];
  hiddenPastCount: number;
  effectiveSelectedSlot: string | null;
  onRetryAvailability: () => void;
  onSelectDate: (nextDate: string) => void;
  onSelectPeriod: (period: string) => void;
  onSelectSlot: (slot: string) => void;
};

export function TimetableGrid({
  date,
  todayHk,
  duration,
  loadingAvailability,
  availabilityError,
  availableSlotCount,
  slotStates,
  nonPastGroups,
  effectivePeriod,
  visibleSlots,
  hiddenPastCount,
  effectiveSelectedSlot,
  onRetryAvailability,
  onSelectDate,
  onSelectPeriod,
  onSelectSlot,
}: TimetableGridProps) {
  return (
    <div className="space-y-4 border-b border-border py-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-ink">3. 選擇開始時間</h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            {loadingAvailability
              ? "正在讀取即時空檔..."
              : availabilityError
                ? "暫時未能讀取空檔"
                : availableSlotCount > 0
                  ? `當日有 ${availableSlotCount} 個可預約開始時段（連續 ${duration} 小時）`
                  : `當日未有連續 ${duration} 小時空檔，可調短時數或改選其他日期`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <i className="h-2 w-2 rounded-full bg-available" />
            可預約
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="h-2 w-2 rounded-full bg-accent" />
            已選區間
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="h-2 w-2 rounded-full bg-booked" />
            已預約
          </span>
        </div>
      </div>

      {availabilityError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-booked-border bg-booked-soft px-4 py-3 text-xs text-booked-ink"
        >
          <span>{availabilityError}</span>
          <button
            type="button"
            onClick={onRetryAvailability}
            className="rounded-md border border-booked-border bg-surface px-3 py-1.5 font-semibold text-booked-ink transition hover:bg-booked-soft"
          >
            重新載入
          </button>
        </div>
      )}

      {/* 24-Hour Studio Timeline Strip */}
      <div className="rounded-md border border-border bg-surface-subtle p-3.5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-ink-secondary">
            24 小時時間軸
          </span>
          {effectiveSelectedSlot && (
            <span className="rounded bg-accent-soft px-2 py-0.5 font-[family-name:var(--font-mono)] text-xs font-semibold text-accent-ink tabular-nums">
              {formatTimeRange(effectiveSelectedSlot, duration)}
            </span>
          )}
        </div>

        <div
          className="grid grid-cols-[repeat(24,minmax(0,1fr))] gap-1"
          role="group"
          aria-label="24 小時空檔狀態條"
        >
          {SLOTS.map((time) => {
            const state = slotStates.get(time) ?? "available";
            const isInRange = isSlotInSelectedRange(
              time,
              effectiveSelectedSlot,
              duration,
            );
            const canClick =
              Boolean(date) &&
              !loadingAvailability &&
              !availabilityError &&
              state === "available";

            let barClass = "bg-available/40 hover:bg-accent/80";
            if (loadingAvailability || !date) {
              barClass = "animate-pulse bg-surface-recessed";
            } else if (isInRange) {
              barClass = "bg-accent";
            } else if (state === "booked") {
              barClass = "bg-booked/70";
            } else if (state === "insufficient") {
              barClass = "bg-border-strong";
            } else if (state === "past") {
              barClass = "bg-past-bar";
            }

            return (
              <button
                key={time}
                type="button"
                disabled={!canClick}
                title={`${time}（${
                  state === "available"
                    ? "可預約"
                    : state === "booked"
                      ? "已被預約"
                      : state === "insufficient"
                        ? `空檔不足 ${duration} 小時`
                        : "已過時段"
                }）`}
                onClick={() => {
                  onSelectSlot(time);
                  if (!visibleSlots.includes(time)) {
                    onSelectPeriod("all");
                  }
                }}
                className={`h-5 rounded-[3px] transition ${barClass} ${
                  canClick ? "cursor-pointer" : "cursor-default"
                }`}
              />
            );
          })}
        </div>

        <div className="mt-1.5 flex justify-between font-[family-name:var(--font-mono)] text-[10px] text-ink-muted tabular-nums">
          <span>00:00</span>
          <span>06:00</span>
          <span>12:00</span>
          <span>18:00</span>
          <span>24:00</span>
        </div>
      </div>

      {/* Period Filter + Clickable Time Grid */}
      {loadingAvailability || !date ? (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {Array.from({ length: 12 }).map((_, index) => (
            <div
              key={index}
              className="h-10 animate-pulse rounded-md bg-surface-recessed"
            />
          ))}
        </div>
      ) : nonPastGroups.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-border bg-surface-subtle px-4 py-4">
          <div>
            <p className="text-sm font-bold text-ink">今日所有開始時段已結束</p>
            <p className="mt-0.5 text-xs text-ink-muted">
              你可以直接預約明日凌晨 00:00 起嘅時段。
            </p>
          </div>
          {todayHk && (
            <button
              type="button"
              onClick={() => onSelectDate(addDaysToDateString(todayHk, 1))}
              className="rounded-md bg-accent px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-accent-hover"
            >
              查看明日時段
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {nonPastGroups.length > 1 ? (
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => onSelectPeriod("all")}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    effectivePeriod === "all"
                      ? "bg-btn-neutral-bg text-btn-neutral-ink"
                      : "text-ink-muted hover:bg-surface-recessed hover:text-ink"
                  }`}
                >
                  全部
                </button>
                {nonPastGroups.map((group) => {
                  const active = effectivePeriod === group.label;
                  return (
                    <button
                      key={group.label}
                      type="button"
                      onClick={() => onSelectPeriod(group.label)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                        active
                          ? "bg-btn-neutral-bg text-btn-neutral-ink"
                          : "text-ink-muted hover:bg-surface-recessed hover:text-ink"
                      }`}
                    >
                      {group.label}
                      <span className="ml-1 font-[family-name:var(--font-mono)] text-[10px] opacity-70 tabular-nums">
                        {group.shortRange}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <span className="text-xs font-semibold text-ink-secondary">
                今日餘下時段
              </span>
            )}

            {hiddenPastCount > 0 && (
              <span className="text-[11px] text-ink-muted">
                已隱藏 {hiddenPastCount} 個已過時段
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {visibleSlots.map((time) => {
              const state = slotStates.get(time) ?? "available";
              const isSelectedStart = effectiveSelectedSlot === time;
              const isInRange = isSlotInSelectedRange(
                time,
                effectiveSelectedSlot,
                duration,
              );
              const disabled =
                Boolean(availabilityError) || state !== "available";

              let pillStyle =
                "border-border bg-surface text-ink hover:border-accent hover:bg-accent-soft";
              let dotClass = "bg-available";

              if (isSelectedStart) {
                pillStyle = "border-accent bg-accent text-white";
                dotClass = "bg-white";
              } else if (isInRange) {
                pillStyle =
                  "border-accent-border bg-accent-soft text-accent-ink";
                dotClass = "bg-accent";
              } else if (state === "booked") {
                pillStyle =
                  "cursor-not-allowed border-booked-border bg-booked-soft text-booked-ink/70 line-through";
                dotClass = "bg-booked/70";
              } else if (state === "insufficient") {
                pillStyle =
                  "cursor-not-allowed border-dashed border-border bg-surface-subtle text-ink-faint";
                dotClass = "bg-border-strong";
              }

              return (
                <button
                  key={time}
                  type="button"
                  disabled={disabled}
                  title={
                    state === "insufficient"
                      ? `空檔不足 ${duration} 小時，可嘗試縮短時數`
                      : state === "booked"
                        ? "此小時已被預約"
                        : `選擇 ${formatTimeRange(time, duration)}`
                  }
                  onClick={() => onSelectSlot(time)}
                  aria-pressed={isSelectedStart}
                  className={`flex h-10 items-center justify-center gap-2 rounded-md border px-2.5 font-[family-name:var(--font-mono)] text-sm font-semibold tabular-nums transition ${pillStyle}`}
                >
                  <i className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
                  <span>{time}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {effectiveSelectedSlot &&
        timeToMinutes(effectiveSelectedSlot) + duration * 60 > 24 * 60 && (
          <p className="rounded-md border border-accent-border bg-accent-soft px-3.5 py-2.5 text-xs text-accent-ink-strong">
            跨午夜預約：已選擇{" "}
            <span className="font-[family-name:var(--font-mono)] font-semibold tabular-nums">
              {formatTimeRange(effectiveSelectedSlot, duration)}
            </span>
            ，時段會自動延伸至翌日。
          </p>
        )}
    </div>
  );
}
