import test from "node:test";
import assert from "node:assert/strict";
import {
  addDaysToDateString,
  calculateAmount,
  formatBookingRef,
  formatEndTime,
  getHongKongNow,
  getSlotState,
  getUpcomingDates,
  isSlotInPast,
  isSlotInSelectedRange,
  isValidDateString,
  isValidEmail,
  isValidPhone,
  SLOT_GROUPS,
  SLOTS,
  validateBookingInput,
} from "./booking.ts";

test("24-hour slot generation covers 00:00 through 23:00", () => {
  assert.equal(SLOTS.length, 24);
  assert.equal(SLOTS[0], "00:00");
  assert.equal(SLOTS[23], "23:00");
  assert.equal(
    SLOT_GROUPS.reduce((sum, group) => sum + group.slots.length, 0),
    24,
  );
});

test("formatBookingRef and calculateAmount", () => {
  assert.equal(formatBookingRef(7), "TBR-000007");
  assert.equal(formatBookingRef(123456), "TBR-123456");
  assert.equal(calculateAmount(1), 180);
  assert.equal(calculateAmount(6), 1080);
});

test("formatEndTime handles same day and next-day midnight rollover", () => {
  assert.equal(formatEndTime("00:00", 2), "02:00");
  assert.equal(formatEndTime("18:00", 2), "20:00");
  assert.equal(formatEndTime("22:00", 2), "翌日 00:00");
  assert.equal(formatEndTime("23:00", 6), "翌日 05:00");
});

test("isValidDateString validates calendar dates strictly", () => {
  assert.equal(isValidDateString("2026-12-03"), true);
  assert.equal(isValidDateString("2024-02-29"), true);
  assert.equal(isValidDateString("2026-02-29"), false);
  assert.equal(isValidDateString("2026-02-30"), false);
  assert.equal(isValidDateString("2026-13-01"), false);
  assert.equal(isValidDateString("not-a-date"), false);
});

test("Hong Kong timezone date and past-slot checks handle UTC boundary accurately", () => {
  // 2026-12-03T16:30:00Z is 2026-12-04 00:30 in Asia/Hong_Kong (UTC+8)
  const utcEvening = new Date("2026-12-03T16:30:00Z");
  const hk = getHongKongNow(utcEvening);
  assert.equal(hk.date, "2026-12-04");
  assert.equal(hk.hour, 0);
  assert.equal(hk.minute, 30);

  // Yesterday in HK is in the past
  assert.equal(isSlotInPast("2026-12-03", "23:00", utcEvening), true);
  // 00:00 today has started (00:30), 01:00 is still bookable
  assert.equal(isSlotInPast("2026-12-04", "00:00", utcEvening), true);
  assert.equal(isSlotInPast("2026-12-04", "01:00", utcEvening), false);
});

test("addDaysToDateString and getUpcomingDates generate consecutive dates", () => {
  assert.equal(addDaysToDateString("2026-12-30", 3), "2027-01-02");
  assert.deepEqual(getUpcomingDates(3, "2026-12-30"), [
    "2026-12-30",
    "2026-12-31",
    "2027-01-01",
  ]);
});

test("getSlotState distinguishes booked, insufficient duration, past, and cross-midnight overlaps", () => {
  // 2026-12-04 00:15 HKT -> 00:00 is past, 01:00+ on Dec 4 are future
  const now = new Date("2026-12-03T16:15:00Z");
  const bookings = [
    // Previous day Dec 3 22:00 for 4h -> spills into Dec 4 00:00–02:00
    { room_id: "main", booking_date: "2026-12-03", start_time: "22:00", duration_hours: 4 },
    // Same day Dec 4 18:00 for 2h
    { room_id: "main", booking_date: "2026-12-04", start_time: "18:00", duration_hours: 2 },
    // Next day Dec 5 01:00 for 2h -> blocks Dec 4 23:00 for 3h/4h, allows 1h/2h
    { room_id: "main", booking_date: "2026-12-05", start_time: "01:00", duration_hours: 2 },
  ];

  // Past slot
  assert.equal(getSlotState("2026-12-04", "00:00", 1, bookings, now), "past");

  // Previous day spillover marks Dec 4 01:00 as booked, 02:00 as available
  assert.equal(getSlotState("2026-12-04", "01:00", 1, bookings, now), "booked");
  assert.equal(getSlotState("2026-12-04", "02:00", 2, bookings, now), "available");

  // Same-day overlap: 17:00 is free for 1h, insufficient for 2h
  assert.equal(getSlotState("2026-12-04", "17:00", 1, bookings, now), "available");
  assert.equal(getSlotState("2026-12-04", "17:00", 2, bookings, now), "insufficient");

  // Next-day overlap: 23:00 allows 2h (ends 01:00), insufficient for 3h (ends 02:00)
  assert.equal(getSlotState("2026-12-04", "23:00", 2, bookings, now), "available");
  assert.equal(getSlotState("2026-12-04", "23:00", 3, bookings, now), "insufficient");
  assert.equal(getSlotState("2026-12-04", "23:00", 4, bookings, now), "insufficient");

  // On a clear future day (Dec 6), 23:00 for 4h (ends翌日 03:00) is fully available!
  assert.equal(getSlotState("2026-12-06", "23:00", 4, [], now), "available");
  assert.equal(getSlotState("2026-12-06", "00:00", 4, [], now), "available");
});

test("isSlotInSelectedRange highlights full booking block", () => {
  assert.equal(isSlotInSelectedRange("17:00", "18:00", 3), false);
  assert.equal(isSlotInSelectedRange("18:00", "18:00", 3), true);
  assert.equal(isSlotInSelectedRange("19:00", "18:00", 3), true);
  assert.equal(isSlotInSelectedRange("20:00", "18:00", 3), true);
  assert.equal(isSlotInSelectedRange("21:00", "18:00", 3), false);
  assert.equal(isSlotInSelectedRange("18:00", null, 3), false);
});

test("email and phone validators", () => {
  assert.equal(isValidEmail("band@example.com"), true);
  assert.equal(isValidEmail("@"), false);
  assert.equal(isValidEmail("bad@domain"), false);

  assert.equal(isValidPhone("9123 4567"), true);
  assert.equal(isValidPhone("+852 9123-4567"), true);
  assert.equal(isValidPhone("12345"), false);
  assert.equal(isValidPhone("abc12345678"), false);
});

test("validateBookingInput supports 24-hour cross-midnight slots and rejects invalid input", () => {
  const now = new Date("2026-12-04T02:00:00Z"); // 10:00 HKT

  // 23:00 + 6h (ends next day 05:00) is valid in 24-hour mode
  const lateNight = validateBookingInput(
    {
      date: "2026-12-05",
      slot: "23:00",
      duration: 6,
      contactName: "  The Echoes  ",
      contactPhone: "9123 4567",
      email: "  Band@Example.com ",
      notes: "Late night jam",
    },
    now,
  );
  assert.equal(lateNight.ok, true);
  if (lateNight.ok) {
    assert.equal(lateNight.data.contactName, "The Echoes");
    assert.equal(lateNight.data.email, "band@example.com");
    assert.equal(lateNight.data.duration, 6);
  }

  // 02:00 AM slot on a future day is valid
  const earlyMorning = validateBookingInput(
    {
      date: "2026-12-05",
      slot: "02:00",
      duration: 2,
      contactName: "Midnight Band",
      contactPhone: "9876 5432",
      email: "jam@example.com",
    },
    now,
  );
  assert.equal(earlyMorning.ok, true);

  // Past slot rejected
  const past = validateBookingInput(
    {
      date: "2026-12-04",
      slot: "10:00",
      duration: 1,
      contactName: "Band",
      contactPhone: "91234567",
      email: "band@example.com",
    },
    now,
  );
  assert.equal(past.ok, false);

  // Duration > 6 rejected
  const tooLong = validateBookingInput(
    {
      date: "2026-12-05",
      slot: "15:00",
      duration: 7,
      contactName: "Band",
      contactPhone: "91234567",
      email: "band@example.com",
    },
    now,
  );
  assert.equal(tooLong.ok, false);
});
