import { NextResponse } from "next/server";
import { sql } from "@vercel/postgres";
import { ensureSchema } from "@/lib/db";
import {
  calculateAmount,
  formatBookingRef,
  isValidDateString,
  ROOM_ID,
  validateBookingInput,
} from "@/lib/booking";
import { sendBookingReceivedEmails } from "@/lib/email";

export async function GET(request: Request) {
  const date = new URL(request.url).searchParams.get("date")?.trim() ?? "";
  if (!isValidDateString(date)) {
    return NextResponse.json(
      { error: "請提供有效日期（YYYY-MM-DD）。" },
      { status: 400 },
    );
  }

  try {
    await ensureSchema();
    // Include adjacent days so cross-midnight bookings (e.g. previous day 22:00-02:00
    // or next day 01:00) are reflected accurately on a 24-hour timetable.
    const result = await sql<{
      room_id: string;
      booking_date: string;
      start_time: string;
      duration_hours: number;
    }>`
      SELECT room_id, booking_date::text, start_time, duration_hours
      FROM bookings
      WHERE booking_date BETWEEN (${date}::date - INTERVAL '1 day') AND (${date}::date + INTERVAL '1 day')
        AND status NOT IN ('CANCELLED', 'REJECTED')
    `;
    return NextResponse.json(
      { bookings: result.rows },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Availability request failed:", error);
    return NextResponse.json(
      { error: "暫時未能讀取時段，請稍後再試。" },
      { status: 503 },
    );
  }
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "提交資料格式不正確，請重新提交。" },
      { status: 400 },
    );
  }

  const validation = validateBookingInput(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const { date, slot, duration, email, contactName, contactPhone, notes } =
    validation.data;

  try {
    await ensureSchema();
    // Room-level advisory lock serializes concurrent cross-midnight bookings safely.
    const inserted = await sql<{ id: number }>`
      WITH room_lock AS MATERIALIZED (
        SELECT pg_advisory_xact_lock(hashtext(${ROOM_ID}))
      ),
      conflicts AS MATERIALIZED (
        SELECT bookings.id
        FROM bookings
        CROSS JOIN room_lock
        WHERE booking_date BETWEEN (${date}::date - INTERVAL '1 day') AND (${date}::date + INTERVAL '1 day')
          AND status NOT IN ('CANCELLED', 'REJECTED')
          AND (booking_date + start_time::time) < (${date}::date + ${slot}::time + ${duration} * INTERVAL '1 hour')
          AND (booking_date + start_time::time + duration_hours * INTERVAL '1 hour') > (${date}::date + ${slot}::time)
        LIMIT 1
      ),
      created AS (
        INSERT INTO bookings (
          room_id,
          booking_date,
          start_time,
          duration_hours,
          contact_email,
          contact_name,
          contact_phone,
          notes,
          status
        )
        SELECT
          ${ROOM_ID},
          ${date},
          ${slot},
          ${duration},
          ${email},
          ${contactName},
          ${contactPhone},
          ${notes},
          'PENDING_REVIEW'
        WHERE NOT EXISTS (SELECT 1 FROM conflicts)
        RETURNING id
      )
      SELECT id FROM created
    `;

    if (inserted.rows.length === 0) {
      return NextResponse.json(
        { error: "呢個時段同現有 booking 重疊，請重新選擇時間。" },
        { status: 409 },
      );
    }

    const bookingId = inserted.rows[0].id;
    const bookingRef = formatBookingRef(bookingId);
    const emailResult = await sendBookingReceivedEmails({
      id: bookingId,
      bookingDate: date,
      startTime: slot,
      durationHours: duration,
      contactEmail: email,
      contactName,
      contactPhone,
      notes,
    });

    return NextResponse.json(
      {
        ok: true,
        bookingRef,
        amount: calculateAmount(duration),
        status: "PENDING_REVIEW",
        emailSent: emailResult.sent,
        emailWarning: emailResult.warning,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Booking request failed:", error);
    return NextResponse.json(
      { error: "預約服務暫時無法連接，請稍後再試。" },
      { status: 503 },
    );
  }
}
