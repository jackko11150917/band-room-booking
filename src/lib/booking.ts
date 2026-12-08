export const ROOM_ID = "main";
export const ROOM_NAME = "Tiny Band Room";
export const STUDIO_DISTRICT = "葵涌";
export const STUDIO_ADDRESS = "新界葵涌葵秀路 8–10 號瑞森工業大廈 20 樓 C1 室";
export const STUDIO_MAPS_QUERY = "新界葵涌葵秀路8-10號 瑞森工業大廈";
export const STUDIO_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STUDIO_MAPS_QUERY)}`;
export const STUDIO_MAPS_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(STUDIO_MAPS_QUERY)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
export const HOURLY_PRICE_HKD = 180;
export const OPEN_HOUR = 0;
export const LAST_START_HOUR = 23;
export const MIN_DURATION_HOURS = 1;
export const MAX_DURATION_HOURS = 6;
export const DURATIONS = [1, 2, 3, 4, 5, 6] as const;
export const HK_TIMEZONE = "Asia/Hong_Kong";

export const SLOTS = Array.from(
  { length: LAST_START_HOUR - OPEN_HOUR + 1 },
  (_, index) => `${String(index + OPEN_HOUR).padStart(2, "0")}:00`,
);

export const SLOT_SET = new Set<string>(SLOTS);

export const SLOT_GROUPS = [
  { label: "深夜", range: "00:00 – 05:00", shortRange: "00–05", slots: SLOTS.slice(0, 6) },
  { label: "早上", range: "06:00 – 11:00", shortRange: "06–11", slots: SLOTS.slice(6, 12) },
  { label: "下午", range: "12:00 – 17:00", shortRange: "12–17", slots: SLOTS.slice(12, 18) },
  { label: "晚上", range: "18:00 – 23:00", shortRange: "18–23", slots: SLOTS.slice(18, 24) },
] as const;

export const PENDING_BOOKING_STATUSES = [
  "PENDING_REVIEW",
  "PENDING",
  "AWAITING_PAYMENT",
] as const;

export type BookingStatus =
  | "PENDING_REVIEW"
  | "PENDING"
  | "AWAITING_PAYMENT"
  | "CONFIRMED"
  | "REJECTED"
  | "CANCELLED";

export type AvailabilityBlock = {
  room_id: string;
  booking_date?: string;
  start_time: string;
  duration_hours: number;
};

export type BookingRecord = {
  id: number;
  room_id: string;
  booking_date: string;
  start_time: string;
  duration_hours: number;
  contact_email: string;
  contact_name: string | null;
  contact_phone: string | null;
  notes: string | null;
  status: string;
  created_at?: string;
  confirmed_at?: string | null;
};

export type SlotState = "available" | "booked" | "insufficient" | "past";

export function formatBookingRef(id: number): string {
  return `TBR-${String(id).padStart(6, "0")}`;
}

export function calculateAmount(durationHours: number): number {
  return HOURLY_PRICE_HKD * durationHours;
}

export function timeToMinutes(time: string): number {
  const [hoursStr, minutesStr] = time.split(":");
  return Number(hoursStr) * 60 + Number(minutesStr ?? 0);
}

export function formatEndTime(startTime: string, durationHours: number): string {
  const endMinutes = timeToMinutes(startTime) + durationHours * 60;
  const endHours = Math.floor(endMinutes / 60) % 24;
  const mins = endMinutes % 60;
  const endTime = `${String(endHours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
  return endMinutes >= 24 * 60 ? `翌日 ${endTime}` : endTime;
}

export function formatTimeRange(startTime: string, durationHours: number): string {
  return `${startTime} – ${formatEndTime(startTime, durationHours)}`;
}

export function formatDateZh(date: string): string {
  if (!isValidDateString(date)) return "請選擇日期";
  return new Intl.DateTimeFormat("zh-HK", {
    month: "short",
    day: "numeric",
    weekday: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

export function isValidDateString(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.toISOString().slice(0, 10) === date;
}

export function diffDays(dateA: string, dateB: string): number {
  const msPerDay = 86_400_000;
  const timeA = Date.parse(`${dateA}T00:00:00.000Z`);
  const timeB = Date.parse(`${dateB}T00:00:00.000Z`);
  return Math.round((timeA - timeB) / msPerDay);
}

export function getHongKongNow(now: Date = new Date()): {
  date: string;
  hour: number;
  minute: number;
  totalMinutes: number;
} {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: HK_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const lookup = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  const year = lookup("year");
  const month = lookup("month");
  const day = lookup("day");
  const hour = Number(lookup("hour"));
  const minute = Number(lookup("minute"));

  return {
    date: `${year}-${month}-${day}`,
    hour,
    minute,
    totalMinutes: hour * 60 + minute,
  };
}

export function addDaysToDateString(date: string, days: number): string {
  const parsed = new Date(`${date}T00:00:00.000Z`);
  parsed.setUTCDate(parsed.getUTCDate() + days);
  return parsed.toISOString().slice(0, 10);
}

export function getUpcomingDates(count: number, baseDate?: string): string[] {
  const start = baseDate && isValidDateString(baseDate) ? baseDate : getHongKongNow().date;
  return Array.from({ length: count }, (_, index) => addDaysToDateString(start, index));
}

export function isSlotInPast(
  date: string,
  startTime: string,
  now: Date = new Date(),
): boolean {
  if (!isValidDateString(date)) return false;
  const hkNow = getHongKongNow(now);
  if (date < hkNow.date) return true;
  if (date > hkNow.date) return false;
  return timeToMinutes(startTime) <= hkNow.totalMinutes;
}

function getRelativeInterval(
  booking: AvailabilityBlock,
  targetDate: string,
): { start: number; end: number } {
  const dayOffset =
    booking.booking_date && isValidDateString(booking.booking_date) && isValidDateString(targetDate)
      ? diffDays(booking.booking_date, targetDate)
      : 0;
  const start = dayOffset * 1440 + timeToMinutes(booking.start_time);
  return { start, end: start + booking.duration_hours * 60 };
}

export function isHourBooked(
  date: string,
  startTime: string,
  bookings: AvailabilityBlock[],
): boolean {
  const startAt = timeToMinutes(startTime);
  const endAt = startAt + 60;
  return bookings.some((booking) => {
    const interval = getRelativeInterval(booking, date);
    return startAt < interval.end && interval.start < endAt;
  });
}

export function hasOverlap(
  date: string,
  startTime: string,
  durationHours: number,
  bookings: AvailabilityBlock[],
): boolean {
  const startAt = timeToMinutes(startTime);
  const endAt = startAt + durationHours * 60;
  return bookings.some((booking) => {
    const interval = getRelativeInterval(booking, date);
    return startAt < interval.end && interval.start < endAt;
  });
}

export function getSlotState(
  date: string,
  startTime: string,
  durationHours: number,
  bookings: AvailabilityBlock[],
  now: Date = new Date(),
): SlotState {
  if (isSlotInPast(date, startTime, now)) return "past";
  if (isHourBooked(date, startTime, bookings)) return "booked";
  if (hasOverlap(date, startTime, durationHours, bookings)) return "insufficient";
  return "available";
}

export function isSlotInSelectedRange(
  slotTime: string,
  selectedStart: string | null,
  durationHours: number,
): boolean {
  if (!selectedStart) return false;
  const slotMin = timeToMinutes(slotTime);
  const startMin = timeToMinutes(selectedStart);
  return slotMin >= startMin && slotMin < startMin + durationHours * 60;
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed) && trimmed.length <= 254;
}

export function normalizePhone(phone: string): string {
  return phone.trim().replace(/\s+/g, " ");
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^\d]/g, "");
  return digits.length >= 8 && digits.length <= 15 && /^[+\d\s\-()]+$/.test(phone.trim());
}

export function isPendingStatus(status: string): boolean {
  return (PENDING_BOOKING_STATUSES as readonly string[]).includes(status);
}

export function getStatusMeta(status: string): {
  label: string;
  tone: "pending" | "confirmed" | "rejected" | "cancelled";
  isPending: boolean;
} {
  if (isPendingStatus(status)) {
    return { label: "待核實付款", tone: "pending", isPending: true };
  }
  if (status === "CONFIRMED") {
    return { label: "已確認", tone: "confirmed", isPending: false };
  }
  if (status === "REJECTED") {
    return { label: "已拒絕", tone: "rejected", isPending: false };
  }
  if (status === "CANCELLED") {
    return { label: "已取消", tone: "cancelled", isPending: false };
  }
  return { label: status, tone: "pending", isPending: false };
}

export type PayMeConfig = {
  paymentUrl: string | null;
  accountName: string | null;
  phone: string | null;
};

export function getPayMePaymentUrl(): string | null {
  const value = process.env.NEXT_PUBLIC_PAYME_PAYMENT_URL?.trim();
  if (!value) return null;
  try {
    return new URL(value).protocol === "https:" ? value : null;
  } catch {
    return null;
  }
}

export function getPayMeConfig(): PayMeConfig {
  const accountName = process.env.NEXT_PUBLIC_PAYME_ACCOUNT_NAME?.trim() || null;
  const phone = process.env.NEXT_PUBLIC_PAYME_PHONE?.trim() || null;
  return {
    paymentUrl: getPayMePaymentUrl(),
    accountName,
    phone,
  };
}

export type BookingInputValidation =
  | {
      ok: true;
      data: {
        date: string;
        slot: string;
        duration: number;
        email: string;
        contactName: string;
        contactPhone: string;
        notes: string | null;
      };
    }
  | { ok: false; error: string };

export function validateBookingInput(
  input: {
    date?: unknown;
    slot?: unknown;
    duration?: unknown;
    email?: unknown;
    contactName?: unknown;
    contactPhone?: unknown;
    notes?: unknown;
  },
  now: Date = new Date(),
): BookingInputValidation {
  const date = typeof input.date === "string" ? input.date.trim() : "";
  const slot = typeof input.slot === "string" ? input.slot.trim() : "";
  const duration = Number(input.duration);
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const contactName =
    typeof input.contactName === "string" ? input.contactName.trim() : "";
  const contactPhone =
    typeof input.contactPhone === "string" ? normalizePhone(input.contactPhone) : "";
  const notesRaw = typeof input.notes === "string" ? input.notes.trim() : "";
  const notes = notesRaw.length > 0 ? notesRaw.slice(0, 300) : null;

  if (!isValidDateString(date)) {
    return { ok: false, error: "請選擇有效嘅預約日期。" };
  }
  if (!SLOT_SET.has(slot)) {
    return { ok: false, error: "請選擇有效嘅開始時段（00:00 – 23:00）。" };
  }
  if (
    !Number.isInteger(duration) ||
    duration < MIN_DURATION_HOURS ||
    duration > MAX_DURATION_HOURS
  ) {
    return { ok: false, error: "預約時數只支援 1 至 6 小時。" };
  }
  if (isSlotInPast(date, slot, now)) {
    return { ok: false, error: "不能預約已過去嘅日期或時段。" };
  }
  if (!contactName || contactName.length > 80) {
    return { ok: false, error: "請填寫聯絡人名稱或樂隊名（1–80 字）。" };
  }
  if (!isValidPhone(contactPhone)) {
    return { ok: false, error: "請填寫有效嘅 WhatsApp / 聯絡電話（至少 8 位數字）。" };
  }
  if (!isValidEmail(email)) {
    return { ok: false, error: "請填寫有效嘅聯絡電郵地址。" };
  }

  return {
    ok: true,
    data: {
      date,
      slot,
      duration,
      email,
      contactName,
      contactPhone,
      notes,
    },
  };
}
