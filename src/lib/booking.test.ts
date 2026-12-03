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
  validateBookingInput,
} from "./booking.ts";

test("formatBookingRef and calculateAmount", () => {
  assert.equal(formatBookingRef(7), "TBR-000007");
  assert.equal(formatBookingRef(123456), "TBR-123456");
  assert.equal(calculateAmount(1), 180);
  assert.equal(calculateAmount(4), 720);
});

test("formatEndTime handles same day and next-day midnight rollover", () => {
  assert.equal(formatEndTime("18:00", 2), "20:00");
  assert.equal(formatEndTime("22:00", 2), "翌日 00:00");
  assert.equal(formatEndTime("23:00", 3), "翌日 02:00");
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
  // Later today in HK is still bookable
  assert.equal(isSlotInPast("2026-12-04", "10:00", utcEvening), false);

  // 2026-12-04 14:15 HKT -> 14:00 is past, 15:00 is available
  const hkAfternoon = new Date("2026-12-04T06:15:00Z");
  assert.equal(isSlotInPast("2026-12-04", "14:00", hkAfternoon), true);
  assert.equal(isSlotInPast("2026-12-04", "15:00", hkAfternoon), false);
});

test("addDaysToDateString and getUpcomingDates generate consecutive dates", () => {
  assert.equal(addDaysToDateString("2026-12-30", 3), "2027-01-02");
  assert.deepEqual(getUpcomingDates(3, "2026-12-30"), [
    "2026-12-30",
    "2026-12-31",
    "2027-01-01",
  ]);
});

test("getSlotState distinguishes booked, insufficient duration, past, and available", () => {
  // 2026-12-04 11:30 HKT
  const now = new Date("2026-12-04T03:30:00Z");
  const existing = [{ room_id: "main", start_time: "18:00", duration_hours: 2 }];

  // Past hours on same day
  assert.equal(getSlotState("2026-12-04", "10:00", 2, existing, now), "past");
  assert.equal(getSlotState("2026-12-04", "11:00", 2, existing, now), "past");

  // Directly booked hours (18:00, 19:00)
  assert.equal(getSlotState("2026-12-04", "18:00", 1, existing, now), "booked");
  assert.equal(getSlotState("2026-12-04", "19:00", 1, existing, now), "booked");

  // 17:00 is free for 1h, but insufficient for 2h because 18:00 is booked
  assert.equal(getSlotState("2026-12-04", "17:00", 1, existing, now), "available");
  assert.equal(getSlotState("2026-12-04", "17:00", 2, existing, now), "insufficient");

  // Closing time 02:00 check: 23:00 allows up to 3h (02:00), rejects 4h (03:00)
  assert.equal(getSlotState("2026-12-04", "23:00", 3, existing, now), "available");
  assert.equal(getSlotState("2026-12-04", "23:00", 4, existing, now), "insufficient");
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

test("validateBookingInput accepts valid bookings and rejects edge cases", () => {
  const now = new Date("2026-12-04T02:00:00Z"); // 10:00 HKT

  const valid = validateBookingInput(
    {
      date: "2026-12-05",
      slot: "23:00",
      duration: 3,
      contactName: "  The Echoes  ",
      contactPhone: "9123 4567",
      email: "  Band@Example.com ",
      notes: "Need extra mic stand",
    },
    now,
  );
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.contactName, "The Echoes");
    assert.equal(valid.data.email, "band@example.com");
    assert.equal(valid.data.duration, 3);
  }

  // Exceeds 02:00 close
  const tooLate = validateBookingInput(
    {
      date: "2026-12-05",
      slot: "23:00",
      duration: 4,
      contactName: "Band",
      contactPhone: "91234567",
      email: "band@example.com",
    },
    now,
  );
  assert.equal(tooLate.ok, false);

  // Past slot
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

  // Missing contact name
  const noName = validateBookingInput(
    {
      date: "2026-12-05",
      slot: "15:00",
      duration: 2,
      contactName: "   ",
      contactPhone: "91234567",
      email: "band@example.com",
    },
    now,
  );
  assert.equal(noName.ok, false);
});
