"use client";

import Link from "next/link";
import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useSession } from "next-auth/react";
import {
  addDaysToDateString,
  type AvailabilityBlock,
  calculateAmount,
  DURATIONS,
  formatDateZh,
  formatEndTime,
  formatTimeRange,
  getHongKongNow,
  getPayMePaymentUrl,
  getSlotState,
  getUpcomingDates,
  HOURLY_PRICE_HKD,
  isSlotInSelectedRange,
  ROOM_ID,
  ROOM_NAME,
  SLOT_GROUPS,
  SLOTS,
  type SlotState,
  timeToMinutes,
} from "@/lib/booking";

type ConfirmedSubmission = {
  bookingRef: string;
  date: string;
  slot: string;
  duration: number;
  amount: number;
  contactName: string;
  contactPhone: string;
  email: string;
};

type AvailabilityState = {
  requestKey: string;
  bookings: AvailabilityBlock[];
  error: string;
};

function subscribeMinuteClock(callback: () => void) {
  const timer = window.setInterval(callback, 60_000);
  return () => window.clearInterval(timer);
}

function getMinuteBucketSnapshot() {
  return Math.floor(Date.now() / 60_000);
}

function getMinuteBucketServerSnapshot() {
  return null;
}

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

export function BookingSection() {
  const { data: session } = useSession();

  const minuteBucket = useSyncExternalStore(
    subscribeMinuteClock,
    getMinuteBucketSnapshot,
    getMinuteBucketServerSnapshot,
  );

  const nowTick = useMemo(
    () => (minuteBucket !== null ? new Date(minuteBucket * 60_000) : null),
    [minuteBucket],
  );
  const todayHk = useMemo(
    () => (nowTick ? getHongKongNow(nowTick).date : ""),
    [nowTick],
  );

  const [selectedDate, setSelectedDate] = useState("");
  const date = selectedDate || todayHk;

  const [duration, setDuration] = useState<number>(2);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [periodFilter, setPeriodFilter] = useState<string>("all");

  const [contactNameInput, setContactNameInput] = useState<string | null>(null);
  const [contactPhone, setContactPhone] = useState("");
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const [notes, setNotes] = useState("");

  const contactName = contactNameInput ?? session?.user?.name ?? "";
  const email = emailInput ?? session?.user?.email ?? "";

  const [reloadToken, setReloadToken] = useState(0);
  const [availabilityState, setAvailabilityState] =
    useState<AvailabilityState | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState<ConfirmedSubmission | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const payMePaymentUrl = getPayMePaymentUrl();
  const currentRequestKey = date ? `${date}:${reloadToken}` : "";

  useEffect(() => {
    if (!date) return;
    const controller = new AbortController();
    const requestKey = `${date}:${reloadToken}`;

    fetch(`/api/bookings?date=${encodeURIComponent(date)}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (response) => {
        const result = (await response.json()) as {
          bookings?: AvailabilityBlock[];
          error?: string;
        };
        if (!response.ok) {
          throw new Error(result.error ?? "暫時未能讀取時段。");
        }
        setAvailabilityState({
          requestKey,
          bookings: result.bookings ?? [],
          error: "",
        });
      })
      .catch((requestError) => {
        if (controller.signal.aborted) return;
        setAvailabilityState({
          requestKey,
          bookings: [],
          error:
            requestError instanceof Error
              ? requestError.message
              : "暫時未能讀取時段。",
        });
      });

    return () => controller.abort();
  }, [date, reloadToken]);

  const loadingAvailability =
    Boolean(date) && availabilityState?.requestKey !== currentRequestKey;
  const availability = useMemo(
    () =>
      availabilityState?.requestKey === currentRequestKey
        ? availabilityState.bookings
        : [],
    [availabilityState, currentRequestKey],
  );
  const availabilityError =
    availabilityState?.requestKey === currentRequestKey
      ? availabilityState.error
      : "";

  const quickDates = useMemo(() => {
    if (!todayHk) return [];
    return getUpcomingDates(7, todayHk);
  }, [todayHk]);

  const slotStates = useMemo(() => {
    const map = new Map<string, SlotState>();
    if (!date || !nowTick) return map;
    for (const time of SLOTS) {
      map.set(time, getSlotState(date, time, duration, availability, nowTick));
    }
    return map;
  }, [availability, date, duration, nowTick]);

  const effectiveSelectedSlot =
    selectedSlot && slotStates.get(selectedSlot) === "available"
      ? selectedSlot
      : null;

  const availableSlotCount = useMemo(
    () =>
      Array.from(slotStates.values()).filter((state) => state === "available")
        .length,
    [slotStates],
  );

  const nonPastGroups = useMemo(() => {
    return SLOT_GROUPS.map((group) => ({
      ...group,
      visibleSlots: group.slots.filter(
        (time) => (slotStates.get(time) ?? "available") !== "past",
      ),
    })).filter((group) => group.visibleSlots.length > 0);
  }, [slotStates]);

  const effectivePeriod =
    periodFilter === "all" ||
    nonPastGroups.some((group) => group.label === periodFilter)
      ? periodFilter
      : "all";

  const visibleSlots = useMemo(() => {
    if (effectivePeriod === "all") {
      return nonPastGroups.flatMap((group) => group.visibleSlots);
    }
    return (
      nonPastGroups.find((group) => group.label === effectivePeriod)
        ?.visibleSlots ?? []
    );
  }, [effectivePeriod, nonPastGroups]);

  const hiddenPastCount = useMemo(
    () =>
      Array.from(slotStates.values()).filter((state) => state === "past").length,
    [slotStates],
  );

  function handleSelectDate(nextDate: string) {
    if (confirmed) return;
    setSelectedDate(nextDate);
    setSelectedSlot(null);
    setPeriodFilter("all");
    setError("");
  }

  function handleSelectDuration(nextDuration: number) {
    if (confirmed) return;
    setDuration(nextDuration);
    setError("");
  }

  async function handleCopyRef(refCode: string) {
    try {
      await navigator.clipboard.writeText(refCode);
      setCopiedRef(true);
      window.setTimeout(() => setCopiedRef(false), 2200);
    } catch {
      setCopiedRef(false);
    }
  }

  function handleResetForNewBooking() {
    setConfirmed(null);
    setSelectedSlot(null);
    setNotes("");
    setError("");
    setCopiedRef(false);
    setReloadToken((token) => token + 1);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!date || !effectiveSelectedSlot || confirmed) return;

    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          slot: effectiveSelectedSlot,
          duration,
          contactName,
          contactPhone,
          email,
          notes,
        }),
      });
      const text = await response.text();
      const result = text
        ? (JSON.parse(text) as {
            error?: string;
            bookingRef?: string;
            amount?: number;
          })
        : {};

      if (!response.ok) {
        if (response.status === 409) {
          setReloadToken((token) => token + 1);
        }
        throw new Error(result.error ?? "預約未能完成，請稍後再試。");
      }
      if (!result.bookingRef) {
        throw new Error("未能建立 booking 編號，請稍後再試。");
      }

      setAvailabilityState((current) => {
        if (!current || current.requestKey !== currentRequestKey) return current;
        return {
          ...current,
          bookings: [
            ...current.bookings,
            {
              room_id: ROOM_ID,
              booking_date: date,
              start_time: effectiveSelectedSlot,
              duration_hours: duration,
            },
          ],
        };
      });

      setConfirmed({
        bookingRef: result.bookingRef,
        date,
        slot: effectiveSelectedSlot,
        duration,
        amount: result.amount ?? calculateAmount(duration),
        contactName: contactName.trim(),
        contactPhone: contactPhone.trim(),
        email: email.trim().toLowerCase(),
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "預約未能完成，請稍後再試。",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const totalAmount = calculateAmount(duration);
  const canSubmit =
    Boolean(date) &&
    Boolean(effectiveSelectedSlot) &&
    Boolean(contactName.trim()) &&
    Boolean(contactPhone.trim()) &&
    Boolean(email.trim()) &&
    !loadingAvailability &&
    !availabilityError &&
    !submitting &&
    !confirmed;

  return (
    <section id="book" className="mx-auto max-w-7xl px-5 py-20 lg:px-10 lg:py-28">
      <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="mb-3 text-xs font-bold tracking-[0.28em] text-[#f4ba3b]">
            即時預約時間表
          </p>
          <h2 className="text-4xl font-black leading-[1.05] tracking-[-0.03em] sm:text-6xl">
            一眼睇晒空檔。
            <br />
            <span className="text-[#f4ba3b]">揀個靚時段。</span>
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-6 text-[#aaa69c]">
          獨立一間 {ROOM_NAME}，24 小時全天候開放，每小時 HK${HOURLY_PRICE_HKD}。
          先揀日期同時數，再點選開始時間即可鎖定連續區間（支援跨午夜預約）。
        </p>
      </div>

      {confirmed ? (
        <div className="rounded-[2rem] border border-[#f4ba3b]/40 bg-gradient-to-br from-[#24231b] via-[#1c1c17] to-[#171713] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.45)] sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#9db7a5]/40 bg-[#9db7a5]/10 px-3 py-1 text-xs font-bold text-[#c9e2d1]">
                <span className="h-2 w-2 rounded-full bg-[#9db7a5]" />
                預約申請已收到 · 待核實付款
              </span>
              <h3 className="mt-4 text-2xl font-black sm:text-3xl">
                請完成 PayMe 付款以確認留位
              </h3>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-[#f4ba3b]/30 bg-[#141410] px-4 py-3">
              <div>
                <p className="text-[10px] font-bold tracking-[0.18em] text-[#aaa69c]">
                  預約編號（請填於付款備註）
                </p>
                <p className="mt-0.5 font-[family-name:var(--font-mono)] text-xl font-bold text-[#f4ba3b]">
                  {confirmed.bookingRef}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopyRef(confirmed.bookingRef)}
                className="rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 text-xs font-bold text-[#f5f0e8] transition hover:border-[#f4ba3b] hover:text-[#f4ba3b]"
              >
                {copiedRef ? "已複製 ✓" : "複製編號"}
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <div className="grid gap-3 rounded-2xl border border-white/10 bg-[#151512] p-5 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-[#8f8b81]">日期</p>
                <p className="mt-1 font-bold">
                  {confirmed.date}（{formatDateZh(confirmed.date)}）
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8f8b81]">排練時段</p>
                <p className="mt-1 font-[family-name:var(--font-mono)] font-bold text-[#f4ba3b]">
                  {formatTimeRange(confirmed.slot, confirmed.duration)}（{confirmed.duration} 小時）
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8f8b81]">聯絡人 / 電話</p>
                <p className="mt-1 font-bold">
                  {confirmed.contactName} · {confirmed.contactPhone}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8f8b81]">通知電郵</p>
                <p className="mt-1 break-all font-bold">{confirmed.email}</p>
              </div>
              <div className="flex items-baseline justify-between border-t border-white/10 pt-3 sm:col-span-2">
                <span className="text-xs font-bold tracking-[0.14em] text-[#aaa69c]">
                  應付總額
                </span>
                <span className="font-[family-name:var(--font-display)] text-3xl font-black text-[#f4ba3b]">
                  HK${confirmed.amount}
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#151512] p-5">
              <div className="space-y-3 text-sm leading-6 text-[#cfcabe]">
                <p className="font-bold text-[#f5f0e8]">下一步付款步驟：</p>
                <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-6 text-[#aaa69c]">
                  <li>點擊下方 PayMe 連結並輸入應付金額 HK${confirmed.amount}。</li>
                  <li>
                    付款備註請填寫{" "}
                    <span className="font-[family-name:var(--font-mono)] font-bold text-[#f4ba3b]">
                      {confirmed.bookingRef}
                    </span>
                    ，並保留付款截圖。
                  </li>
                  <li>管理員核實收款後會正式確認預約，並寄出確認電郵。</li>
                </ol>
              </div>

              {payMePaymentUrl ? (
                <a
                  href={payMePaymentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#f4ba3b] px-6 py-4 text-sm font-black text-[#11110f] shadow-[0_8px_28px_rgba(244,186,59,0.28)] transition hover:bg-[#f7c85c]"
                >
                  前往 PayMe 付款（HK${confirmed.amount}）
                  <span aria-hidden="true">↗</span>
                </a>
              ) : (
                <p className="rounded-xl border border-[#e56a45]/30 bg-[#e56a45]/10 p-3.5 text-xs leading-5 text-[#f2b09a]">
                  PayMe 收款連結尚未設定，請暫勿轉帳。管理員會透過 WhatsApp 或電郵聯絡你提供付款安排。
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleResetForNewBooking}
              className="rounded-full border border-white/15 px-5 py-3 text-xs font-bold text-[#f5f0e8] transition hover:border-[#f4ba3b] hover:text-[#f4ba3b]"
            >
              + 預約另一個時段
            </button>
            {session ? (
              <Link
                href="/my-bookings"
                className="rounded-full border border-[#f4ba3b]/40 bg-[#f4ba3b]/10 px-5 py-3 text-xs font-bold text-[#f4ba3b] transition hover:bg-[#f4ba3b]/20"
              >
                前往「我的預約」查看狀態 →
              </Link>
            ) : (
              <Link
                href="/login"
                className="text-xs text-[#aaa69c] underline underline-offset-4 transition hover:text-[#f5f0e8]"
              >
                登入 Google 帳戶可隨時追蹤預約狀態
              </Link>
            )}
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-[2rem] border border-white/10 bg-[#1b1b17]/95 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.4)] sm:p-8"
        >
          {/* Step 1: Date Selection */}
          <div className="space-y-4 border-b border-white/10 pb-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold tracking-[0.22em] text-[#f4ba3b]">
                  STEP 01 · 選擇日期
                </span>
                <p className="mt-1 text-lg font-black">
                  {date ? `${formatDateZh(date)}（${date}）` : "載入日期中..."}
                </p>
              </div>

              <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#131310] px-3.5 py-2.5 text-xs text-[#aaa69c] focus-within:border-[#f4ba3b]">
                <span className="whitespace-nowrap font-bold">其他日期</span>
                <input
                  required
                  type="date"
                  min={todayHk || undefined}
                  value={date}
                  onChange={(event) => handleSelectDate(event.target.value)}
                  className="bg-transparent font-[family-name:var(--font-mono)] text-xs font-bold text-[#f5f0e8] outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
              {quickDates.length === 0
                ? Array.from({ length: 7 }).map((_, index) => (
                    <div
                      key={index}
                      className="h-[74px] animate-pulse rounded-2xl bg-white/[0.04]"
                    />
                  ))
                : quickDates.map((itemDate, index) => {
                    const label = formatQuickDateLabel(itemDate, index);
                    const isSelected = date === itemDate;
                    return (
                      <button
                        key={itemDate}
                        type="button"
                        onClick={() => handleSelectDate(itemDate)}
                        className={`flex flex-col items-center justify-center rounded-2xl border px-2 py-3 text-center transition ${
                          isSelected
                            ? "border-[#f4ba3b] bg-[#f4ba3b] text-[#11110f] shadow-[0_8px_24px_rgba(244,186,59,0.22)]"
                            : "border-white/10 bg-[#141411] text-[#d7d2c8] hover:border-[#f4ba3b]/50 hover:bg-[#1e1e18]"
                        }`}
                      >
                        <span
                          className={`text-[10px] font-bold ${
                            isSelected ? "text-[#11110f]/75" : "text-[#8f8b81]"
                          }`}
                        >
                          {label.top}
                        </span>
                        <span className="mt-0.5 font-[family-name:var(--font-display)] text-xl font-black leading-none">
                          {label.dayNum}
                        </span>
                        <span
                          className={`mt-1 text-[10px] ${
                            isSelected ? "text-[#11110f]/75" : "text-[#8f8b81]"
                          }`}
                        >
                          {label.month}
                        </span>
                      </button>
                    );
                  })}
            </div>
          </div>

          {/* Step 2: Duration & Time Slots */}
          <div className="space-y-5 border-b border-white/10 py-8">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div>
                <span className="text-[11px] font-bold tracking-[0.22em] text-[#f4ba3b]">
                  STEP 02 · 選擇時數及開始時間
                </span>
                <p className="mt-1 text-xs text-[#aaa69c]">
                  {loadingAvailability
                    ? "讀取即時時段中..."
                    : availabilityError
                      ? "暫時未能讀取空檔"
                      : availableSlotCount > 0
                        ? `當日有 ${availableSlotCount} 個可預約開始時段（支援連續 ${duration} 小時）`
                        : `當日已無連續 ${duration} 小時空檔，可嘗試調短時數或改選其他日期`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs font-bold text-[#aaa69c]">
                  預約時數：
                </span>
                {DURATIONS.map((hours) => {
                  const active = duration === hours;
                  return (
                    <button
                      key={hours}
                      type="button"
                      onClick={() => handleSelectDuration(hours)}
                      className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                        active
                          ? "border-[#f4ba3b] bg-[#f4ba3b] text-[#11110f]"
                          : "border-white/10 bg-[#141411] text-[#cfcabe] hover:border-[#f4ba3b]/50"
                      }`}
                    >
                      {hours} 小時
                    </button>
                  );
                })}
              </div>
            </div>

            {availabilityError && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e56a45]/35 bg-[#e56a45]/10 px-4 py-3 text-xs text-[#f4b39f]">
                <span>{availabilityError}</span>
                <button
                  type="button"
                  onClick={() => setReloadToken((token) => token + 1)}
                  className="rounded-lg border border-[#e56a45]/50 px-3 py-1.5 font-bold text-[#f5f0e8] transition hover:bg-[#e56a45]/20"
                >
                  重新載入
                </button>
              </div>
            )}

            {/* Compact 24-Hour Availability Overview Bar */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#141411] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="text-[11px] font-bold tracking-[0.14em] text-[#aaa69c]">
                    24H 狀態一覽
                  </span>
                  {effectiveSelectedSlot && (
                    <span className="rounded-full bg-[#f4ba3b]/15 px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[11px] font-bold text-[#f4ba3b]">
                      {formatTimeRange(effectiveSelectedSlot, duration)}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#8f8b81]">
                  <span className="inline-flex items-center gap-1.5">
                    <i className="h-2 w-2 rounded-full bg-[#9db7a5]" />
                    可選
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <i className="h-2 w-2 rounded-full bg-[#f4ba3b]" />
                    已選
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <i className="h-2 w-2 rounded-full bg-[#e56a45]" />
                    已預約
                  </span>
                </div>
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

                  let barClass = "bg-[#9db7a5]/45 hover:bg-[#f4ba3b]/80";
                  if (loadingAvailability || !date) {
                    barClass = "animate-pulse bg-white/[0.08]";
                  } else if (isInRange) {
                    barClass =
                      "bg-[#f4ba3b] shadow-[0_0_10px_rgba(244,186,59,0.45)]";
                  } else if (state === "booked") {
                    barClass = "bg-[#e56a45]/65";
                  } else if (state === "insufficient") {
                    barClass = "bg-white/15";
                  } else if (state === "past") {
                    barClass = "bg-white/[0.05]";
                  }

                  return (
                    <button
                      key={time}
                      type="button"
                      disabled={!canClick}
                      title={`${time} · ${
                        state === "available"
                          ? "可預約"
                          : state === "booked"
                            ? "已被預約"
                            : state === "insufficient"
                              ? `空檔不足 ${duration} 小時`
                              : "已過時段"
                      }`}
                      onClick={() => {
                        setSelectedSlot(time);
                        if (!visibleSlots.includes(time)) {
                          setPeriodFilter("all");
                        }
                        setError("");
                      }}
                      className={`h-6 rounded-[4px] transition ${barClass} ${
                        canClick ? "cursor-pointer" : "cursor-default"
                      }`}
                    />
                  );
                })}
              </div>

              <div className="mt-2 flex justify-between font-[family-name:var(--font-mono)] text-[10px] text-[#6d6a62]">
                <span>00:00</span>
                <span>06:00</span>
                <span>12:00</span>
                <span>18:00</span>
                <span>24:00</span>
              </div>
            </div>

            {/* Period Filter + Sleek Compact Time Pills */}
            {loadingAvailability || !date ? (
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-11 animate-pulse rounded-xl bg-white/[0.04]"
                  />
                ))}
              </div>
            ) : nonPastGroups.length === 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#141411] px-5 py-5">
                <div>
                  <p className="text-sm font-bold text-[#f5f0e8]">
                    今日所有開始時段已結束
                  </p>
                  <p className="mt-0.5 text-xs text-[#8f8b81]">
                    你可以即時預約明日凌晨 00:00 起嘅任何時段。
                  </p>
                </div>
                {todayHk && (
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectDate(addDaysToDateString(todayHk, 1))
                    }
                    className="rounded-full bg-[#f4ba3b] px-4 py-2 text-xs font-black text-[#11110f] transition hover:bg-[#f7c85c]"
                  >
                    切換至明日 →
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {nonPastGroups.length > 1 ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPeriodFilter("all")}
                        className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                          effectivePeriod === "all"
                            ? "bg-white/15 text-[#f5f0e8]"
                            : "text-[#8f8b81] hover:bg-white/[0.06] hover:text-[#cfcabe]"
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
                            onClick={() => setPeriodFilter(group.label)}
                            className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                              active
                                ? "bg-white/15 text-[#f5f0e8]"
                                : "text-[#8f8b81] hover:bg-white/[0.06] hover:text-[#cfcabe]"
                            }`}
                          >
                            {group.label}
                            <span className="ml-1 font-[family-name:var(--font-mono)] text-[10px] opacity-65">
                              {group.range.slice(0, 2)}–{group.range.slice(8, 10)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-[#cfcabe]">
                      今日餘下時段
                    </span>
                  )}

                  {hiddenPastCount > 0 && (
                    <span className="text-[11px] text-[#706d65]">
                      已隱藏 {hiddenPastCount} 個已過時段
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 md:grid-cols-8">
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
                      "border-white/12 bg-[#141411] text-[#f5f0e8] hover:border-[#f4ba3b] hover:bg-[#f4ba3b]/10";
                    let dotClass = "bg-[#9db7a5]";

                    if (isSelectedStart) {
                      pillStyle =
                        "border-[#f4ba3b] bg-[#f4ba3b] text-[#11110f] shadow-[0_6px_20px_rgba(244,186,59,0.28)]";
                      dotClass = "bg-[#11110f]";
                    } else if (isInRange) {
                      pillStyle =
                        "border-[#f4ba3b]/60 bg-[#f4ba3b]/15 text-[#f4ba3b]";
                      dotClass = "bg-[#f4ba3b]";
                    } else if (state === "booked") {
                      pillStyle =
                        "cursor-not-allowed border-[#e56a45]/20 bg-[#e56a45]/[0.06] text-[#e56a45]/55 line-through";
                      dotClass = "bg-[#e56a45]/70";
                    } else if (state === "insufficient") {
                      pillStyle =
                        "cursor-not-allowed border-dashed border-white/10 bg-transparent text-[#6f6c64]";
                      dotClass = "bg-white/25";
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
                        onClick={() => {
                          setSelectedSlot(time);
                          setError("");
                        }}
                        aria-pressed={isSelectedStart}
                        className={`flex h-11 items-center justify-center gap-2 rounded-xl border px-3 font-[family-name:var(--font-mono)] text-sm font-bold transition ${pillStyle}`}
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
                <p className="rounded-xl border border-[#f4ba3b]/30 bg-[#f4ba3b]/10 px-4 py-2.5 text-xs text-[#fce29f]">
                  跨午夜預約：已選擇{" "}
                  <span className="font-[family-name:var(--font-mono)] font-bold">
                    {formatTimeRange(effectiveSelectedSlot, duration)}
                  </span>
                  ，時段會自動延伸至翌日。
                </p>
              )}
          </div>

          {/* Step 3: Contact Details + Summary */}
          <div className="grid gap-8 pt-8 lg:grid-cols-[1.35fr_1fr]">
            <div className="space-y-5">
              <div>
                <span className="text-[11px] font-bold tracking-[0.22em] text-[#f4ba3b]">
                  STEP 03 · 填寫聯絡資料
                </span>
                <p className="mt-1 text-xs text-[#aaa69c]">
                  方便核對 PayMe 付款及有需要時經 WhatsApp / 電郵聯絡你。
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-xs font-bold text-[#cfcabe]">
                    聯絡人 / 樂隊名稱 <span className="text-[#f4ba3b]">*</span>
                  </span>
                  <input
                    required
                    maxLength={80}
                    type="text"
                    placeholder="例如：阿明 / The Echoes"
                    value={contactName}
                    onChange={(event) => setContactNameInput(event.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#131310] px-4 py-3.5 text-sm text-[#f5f0e8] outline-none placeholder:text-[#66635b] focus:border-[#f4ba3b]"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-xs font-bold text-[#cfcabe]">
                    WhatsApp / 電話 <span className="text-[#f4ba3b]">*</span>
                  </span>
                  <input
                    required
                    type="tel"
                    inputMode="tel"
                    placeholder="例如：9123 4567"
                    value={contactPhone}
                    onChange={(event) => setContactPhone(event.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#131310] px-4 py-3.5 font-[family-name:var(--font-mono)] text-sm text-[#f5f0e8] outline-none placeholder:font-sans placeholder:text-[#66635b] focus:border-[#f4ba3b]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="mb-2 block text-xs font-bold text-[#cfcabe]">
                  聯絡電郵 <span className="text-[#f4ba3b]">*</span>
                </span>
                <input
                  required
                  type="email"
                  placeholder="you@band.com"
                  value={email}
                  onChange={(event) => setEmailInput(event.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#131310] px-4 py-3.5 text-sm text-[#f5f0e8] outline-none placeholder:text-[#66635b] focus:border-[#f4ba3b]"
                />
                <span className="mt-1.5 block text-[11px] text-[#8f8b81]">
                  預約確認通知會寄到此電郵；如已登入 Google 帳戶會自動連結「我的預約」。
                </span>
              </label>

              <label className="block">
                <span className="mb-2 block text-xs font-bold text-[#cfcabe]">
                  備註（選填）
                </span>
                <textarea
                  rows={2}
                  maxLength={300}
                  placeholder="例如：預計人數、需要額外 mic 架或結他線等..."
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  className="w-full resize-none rounded-xl border border-white/10 bg-[#131310] px-4 py-3 text-sm text-[#f5f0e8] outline-none placeholder:text-[#66635b] focus:border-[#f4ba3b]"
                />
              </label>
            </div>

            {/* Summary Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#141411] p-6">
              <div>
                <p className="text-[11px] font-bold tracking-[0.2em] text-[#aaa69c]">
                  預約摘要
                </p>
                <p className="mt-2 text-lg font-black text-[#f5f0e8]">
                  {ROOM_NAME}
                </p>

                <dl className="mt-5 space-y-3 border-y border-white/10 py-5 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#8f8b81]">日期</dt>
                    <dd className="font-bold">
                      {date ? `${date} (${formatDateZh(date)})` : "未選擇"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#8f8b81]">排練時段</dt>
                    <dd className="font-[family-name:var(--font-mono)] font-bold text-[#f4ba3b]">
                      {effectiveSelectedSlot
                        ? `${effectiveSelectedSlot} – ${formatEndTime(effectiveSelectedSlot, duration)}`
                        : "請於上方點選時段"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#8f8b81]">收費明細</dt>
                    <dd className="text-[#cfcabe]">
                      HK${HOURLY_PRICE_HKD} × {duration} 小時
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 flex items-baseline justify-between">
                  <span className="text-xs font-bold tracking-[0.14em] text-[#aaa69c]">
                    總計
                  </span>
                  <p className="font-[family-name:var(--font-display)] text-4xl font-black text-[#f5f0e8]">
                    <span className="mr-1 text-base font-bold text-[#f4ba3b]">
                      HK$
                    </span>
                    {totalAmount}
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-[#e56a45]/35 bg-[#e56a45]/10 px-3.5 py-2.5 text-xs leading-5 text-[#f4b39f]"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="w-full rounded-full bg-[#f4ba3b] px-6 py-4 text-sm font-black tracking-[0.06em] text-[#11110f] shadow-[0_8px_28px_rgba(244,186,59,0.22)] transition hover:bg-[#f7c85c] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
                >
                  {submitting
                    ? "提交預約中..."
                    : effectiveSelectedSlot
                      ? `提交預約申請（HK$${totalAmount}） →`
                      : "請先選擇開始時段"}
                </button>

                <p className="text-center text-[11px] leading-5 text-[#8f8b81]">
                  提交後即時保留時段待核實，完成 PayMe 付款後將收到確認電郵。
                </p>
              </div>
            </div>
          </div>
        </form>
      )}
    </section>
  );
}
