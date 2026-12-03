import { NextResponse } from "next/server";
import { sql } from "@vercel/postgres";
import { ensureSchema } from "@/lib/db";

const roomId = "main";
const slots = new Set(Array.from({ length: 14 }, (_, index) => `${String(index + 10).padStart(2, "0")}:00`));

export async function GET(request: Request) {
  const date = new URL(request.url).searchParams.get("date");
  if (!date) return NextResponse.json({ error: "請提供日期。" }, { status: 400 });
  try {
    await ensureSchema();
    const result = await sql<{ room_id: string; start_time: string; duration_hours: number }>`
      SELECT room_id, start_time, duration_hours
      FROM bookings
      WHERE booking_date = ${date} AND status NOT IN ('CANCELLED', 'REJECTED')
    `;
    return NextResponse.json({ bookings: result.rows });
  } catch (error) {
    console.error("Availability request failed:", error);
    return NextResponse.json({ error: "暫時未能讀取時段，請稍後再試。" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as {
      date?: string;
      slot?: string;
      duration?: string;
      email?: string;
    };
    const duration = Number(body.duration);
    const parsedDate = body.date ? new Date(`${body.date}T00:00:00.000Z`) : null;
    const dateIsValid = Boolean(body.date && parsedDate && !Number.isNaN(parsedDate.getTime()) &&
      /^\d{4}-\d{2}-\d{2}$/.test(body.date) &&
      parsedDate.toISOString().slice(0, 10) === body.date);
    const endHour = Number(body.slot?.slice(0, 2)) + duration;
    if (!dateIsValid || !body.slot || !slots.has(body.slot) || !Number.isInteger(duration) || duration < 1 || duration > 4 || endHour > 26 || !body.email?.includes("@")) {
      return NextResponse.json({ error: "預約資料無效，請檢查日期、時段及時數。" }, { status: 400 });
    }

    await ensureSchema();
    const inserted = await sql<{ id: number }>`
      WITH date_lock AS MATERIALIZED (
        SELECT pg_advisory_xact_lock(hashtext(${body.date}))
      ),
      conflicts AS MATERIALIZED (
        SELECT bookings.id
        FROM bookings
        CROSS JOIN date_lock
        WHERE booking_date = ${body.date}
          AND status NOT IN ('CANCELLED', 'REJECTED')
          AND (booking_date + start_time::time) < (${body.date}::date + ${body.slot}::time + ${duration} * INTERVAL '1 hour')
          AND (booking_date + start_time::time + duration_hours * INTERVAL '1 hour') > (${body.date}::date + ${body.slot}::time)
        LIMIT 1
      ),
      created AS (
        INSERT INTO bookings (room_id, booking_date, start_time, duration_hours, contact_email, status)
        SELECT ${roomId}, ${body.date}, ${body.slot}, ${duration}, ${body.email.toLowerCase()}, 'PENDING_REVIEW'
        WHERE NOT EXISTS (SELECT 1 FROM conflicts)
        RETURNING id
      )
      SELECT id FROM created
    `;
    if (inserted.rows.length === 0) {
      return NextResponse.json({ error: "呢個時段同現有 booking 重疊，請重新選擇時間。" }, { status: 409 });
    }

    const bookingRef = `TBR-${String(inserted.rows[0].id).padStart(6, "0")}`;
    return NextResponse.json({ ok: true, bookingRef, amount: 180 * duration, status: "PENDING_REVIEW" });
  } catch (error) {
    console.error("Booking request failed:", error);
    return NextResponse.json({ error: "Booking service is not configured or is temporarily unavailable. Please try again later." }, { status: 503 });
  }
}
