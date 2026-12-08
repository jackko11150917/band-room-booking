"use client";

import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useSession } from "next-auth/react";
import {
  type AvailabilityBlock,
  calculateAmount,
  formatTimeRange,
  getHongKongNow,
  getPayMeConfig,
  getSlotState,
  getUpcomingDates,
  ROOM_ID,
  SLOT_GROUPS,
  SLOTS,
  type SlotState,
} from "@/lib/booking";
import {
  BookingConfirmation,
  type ConfirmedSubmission,
} from "./booking/BookingConfirmation";
import { BookingSummaryTicket } from "./booking/BookingSummaryTicket";
import { DateDurationBar } from "./booking/DateDurationBar";
import { TimetableGrid } from "./booking/TimetableGrid";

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

  const payMe = getPayMeConfig();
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
      label: group.label,
      range: group.range,
      shortRange: group.shortRange,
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

  function handleSelectSlot(slot: string) {
    setSelectedSlot(slot);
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
            emailSent?: boolean;
            emailWarning?: string;
          })
        : {};

      if (!response.ok) {
        if (response.status === 409) {
          setReloadToken((token) => token + 1);
        }
        throw new Error(result.error ?? "預約未能完成，請稍後再試。");
      }
      if (!result.bookingRef) {
        throw new Error("未能建立預約編號，請稍後再試。");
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
        emailSent: result.emailSent === true,
        emailWarning: result.emailWarning,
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
  const contactComplete =
    Boolean(contactName.trim()) &&
    Boolean(contactPhone.trim()) &&
    Boolean(email.trim());
  const canSubmit =
    Boolean(date) &&
    Boolean(effectiveSelectedSlot) &&
    contactComplete &&
    !loadingAvailability &&
    !availabilityError &&
    !submitting &&
    !confirmed;

  return (
    <section
      id="book"
      className={`mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 lg:px-8 lg:pb-16 ${
        !confirmed && effectiveSelectedSlot ? "pb-24" : "pb-16"
      }`}
    >
      {confirmed ? (
        <BookingConfirmation
          confirmed={confirmed}
          copiedRef={copiedRef}
          payMe={payMe}
          isSignedIn={Boolean(session)}
          onCopyRef={handleCopyRef}
          onReset={handleResetForNewBooking}
        />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]"
        >
          {/* Left Workbench Panel */}
          <div className="rounded-lg border border-border bg-surface p-5 sm:p-6">
            <DateDurationBar
              date={date}
              todayHk={todayHk}
              quickDates={quickDates}
              duration={duration}
              onSelectDate={handleSelectDate}
              onSelectDuration={handleSelectDuration}
            />

            <TimetableGrid
              date={date}
              todayHk={todayHk}
              duration={duration}
              loadingAvailability={loadingAvailability}
              availabilityError={availabilityError}
              availableSlotCount={availableSlotCount}
              slotStates={slotStates}
              nonPastGroups={nonPastGroups}
              effectivePeriod={effectivePeriod}
              visibleSlots={visibleSlots}
              hiddenPastCount={hiddenPastCount}
              effectiveSelectedSlot={effectiveSelectedSlot}
              onRetryAvailability={() => setReloadToken((token) => token + 1)}
              onSelectDate={handleSelectDate}
              onSelectPeriod={setPeriodFilter}
              onSelectSlot={handleSelectSlot}
            />

            {/* Step 4: Contact Details */}
            <div id="contact-details" className="scroll-mt-20 space-y-4 pt-6">
              <div>
                <h2 className="text-sm font-bold text-ink">4. 聯絡資料</h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  用於核對 PayMe 付款及發送預約確認電郵
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-ink">
                    聯絡人 / 樂隊名稱 <span className="text-booked">*</span>
                  </span>
                  <input
                    required
                    maxLength={80}
                    type="text"
                    placeholder="例如：阿明 / The Echoes"
                    value={contactName}
                    onChange={(event) => setContactNameInput(event.target.value)}
                    className="w-full rounded-md border border-border-strong bg-surface-subtle px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-ink-faint focus:border-accent focus:bg-surface"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-ink">
                    WhatsApp / 電話 <span className="text-booked">*</span>
                  </span>
                  <input
                    required
                    type="tel"
                    inputMode="tel"
                    placeholder="例如：9123 4567"
                    value={contactPhone}
                    onChange={(event) => setContactPhone(event.target.value)}
                    className="w-full rounded-md border border-border-strong bg-surface-subtle px-3.5 py-2.5 font-[family-name:var(--font-mono)] text-sm text-ink outline-none placeholder:font-sans placeholder:text-ink-faint focus:border-accent focus:bg-surface"
                  />
                </label>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">
                  聯絡電郵 <span className="text-booked">*</span>
                </span>
                <input
                  required
                  type="email"
                  placeholder="you@band.com"
                  value={email}
                  onChange={(event) => setEmailInput(event.target.value)}
                  className="w-full rounded-md border border-border-strong bg-surface-subtle px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-ink-faint focus:border-accent focus:bg-surface"
                />
                <span className="mt-1 block text-[11px] text-ink-muted">
                  預約確認通知會寄到此電郵；登入 Google 帳戶可於「我的預約」隨時查看。
                </span>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">
                  備註（選填）
                </span>
                <textarea
                  rows={2}
                  maxLength={300}
                  placeholder="例如：預計人數、需要額外 mic 架或結他線等"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  className="w-full resize-none rounded-md border border-border-strong bg-surface-subtle px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-ink-faint focus:border-accent focus:bg-surface"
                />
              </label>
            </div>
          </div>

          {/* Right Sticky Summary Ticket */}
          <BookingSummaryTicket
            date={date}
            duration={duration}
            effectiveSelectedSlot={effectiveSelectedSlot}
            totalAmount={totalAmount}
            error={error}
            canSubmit={canSubmit}
            submitting={submitting}
          />

          {/* Mobile Floating Quick Summary Bar */}
          {effectiveSelectedSlot && (
            <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-nav-bg px-4 py-3 backdrop-blur-md lg:hidden">
              <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-[family-name:var(--font-mono)] text-xs font-semibold text-accent-ink tabular-nums">
                    {formatTimeRange(effectiveSelectedSlot, duration)}（
                    {duration} 小時）
                  </p>
                  <p className="font-[family-name:var(--font-display)] text-lg font-bold leading-tight text-ink tabular-nums">
                    HK${totalAmount}
                  </p>
                </div>

                {canSubmit ? (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="shrink-0 whitespace-nowrap rounded-md bg-accent px-4 py-2.5 text-xs font-bold text-white transition hover:bg-accent-hover disabled:opacity-50"
                  >
                    {submitting ? "提交中..." : "確認提交預約"}
                  </button>
                ) : (
                  <a
                    href="#contact-details"
                    className="shrink-0 whitespace-nowrap rounded-md bg-accent px-4 py-2.5 text-xs font-bold text-white transition hover:bg-accent-hover"
                  >
                    填寫聯絡資料
                  </a>
                )}
              </div>
            </div>
          )}
        </form>
      )}
    </section>
  );
}
