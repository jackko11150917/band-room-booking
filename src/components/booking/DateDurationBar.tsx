"use client";

import { DURATIONS, formatDateZh } from "@/lib/booking";

function formatQuickDateLabel(date: string, index: number): {
  top: string;
  dayNum: string;
  month: string;
} {
  const parsed = new Date(`${date}T12:00:00Z`);
  const dayNum = String(parsed.getUTCDate()).padStart(2, "0");
  const month = `${parsed.getUTCMonth() + 1}月`;
  if (index === 0) return { top: "今日", dayNum, month };
  if (index === 1) return { top: "明日", dayNum, month };
  const weekday = new Intl.DateTimeFormat("zh-HK", {
    weekday: "short",
    timeZone: "UTC",
  }).format(parsed);
  return { top: weekday, dayNum, month };
}

type DateDurationBarProps = {
  date: string;
  todayHk: string;
  quickDates: string[];
  duration: number;
  onSelectDate: (nextDate: string) => void;
  onSelectDuration: (nextDuration: number) => void;
};

export function DateDurationBar({
  date,
  todayHk,
  quickDates,
  duration,
  onSelectDate,
  onSelectDuration,
}: DateDurationBarProps) {
  return (
    <div className="space-y-6 border-b border-[#D8DCD5] pb-6">
      {/* Date Row */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-[#141615]">1. 選擇日期</h2>
            <p className="mt-0.5 text-xs text-[#5F6560]">
              {date ? `${formatDateZh(date)}（${date}）` : "載入日期中..."}
            </p>
          </div>

          <label className="flex items-center gap-2 rounded-md border border-[#C6CBC2] bg-[#F8F9F7] px-3 py-1.5 text-xs text-[#4E534F] focus-within:border-[#1D4ED8] focus-within:bg-white">
            <span className="whitespace-nowrap font-medium">指定日期</span>
            <input
              required
              type="date"
              min={todayHk || undefined}
              value={date}
              onChange={(event) => onSelectDate(event.target.value)}
              className="bg-transparent font-[family-name:var(--font-mono)] text-xs font-semibold text-[#141615] outline-none"
            />
          </label>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {quickDates.length === 0
            ? Array.from({ length: 7 }).map((_, index) => (
                <div
                  key={index}
                  className="h-[68px] animate-pulse rounded-md bg-[#E9EBE6]"
                />
              ))
            : quickDates.map((itemDate, index) => {
                const label = formatQuickDateLabel(itemDate, index);
                const isSelected = date === itemDate;
                return (
                  <button
                    key={itemDate}
                    type="button"
                    onClick={() => onSelectDate(itemDate)}
                    aria-pressed={isSelected}
                    className={`flex flex-col items-center justify-center rounded-md border px-2 py-2.5 text-center transition ${
                      isSelected
                        ? "border-[#1D4ED8] bg-[#1D4ED8] text-white"
                        : "border-[#D8DCD5] bg-white text-[#141615] hover:border-[#141615]"
                    }`}
                  >
                    <span
                      className={`text-[11px] font-medium ${
                        isSelected ? "text-white/80" : "text-[#6F7570]"
                      }`}
                    >
                      {label.top}
                    </span>
                    <span className="mt-0.5 font-[family-name:var(--font-display)] text-lg font-bold leading-none tabular-nums">
                      {label.dayNum}
                    </span>
                    <span
                      className={`mt-1 text-[10px] ${
                        isSelected ? "text-white/80" : "text-[#6F7570]"
                      }`}
                    >
                      {label.month}
                    </span>
                  </button>
                );
              })}
        </div>
      </div>

      {/* Duration Row */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-bold text-[#141615]">2. 排練時數</h2>
          <p className="mt-0.5 text-xs text-[#5F6560]">
            每次可預約連續 1 至 6 小時，支援跨午夜
          </p>
        </div>

        <div
          className="inline-flex flex-wrap gap-1.5"
          role="group"
          aria-label="選擇排練時數"
        >
          {DURATIONS.map((hours) => {
            const active = duration === hours;
            return (
              <button
                key={hours}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectDuration(hours)}
                className={`rounded-md border px-3 py-1.5 text-xs font-semibold tabular-nums transition ${
                  active
                    ? "border-[#1D4ED8] bg-[#1D4ED8] text-white"
                    : "border-[#D8DCD5] bg-white text-[#141615] hover:border-[#141615]"
                }`}
              >
                {hours} 小時
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
