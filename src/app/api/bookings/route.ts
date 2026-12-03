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
    if (!body.date || !body.slot || !slots.has(body.slot) || !Number.isInteger(duration) || duration < 1 || duration > 4 || !body.email?.includes("@")) {
      return NextResponse.json({ error: "Please provide valid booking details." }, { status: 400 });
    }

    await ensureSchema();
    const existing = await sql<{ start_time: string; duration_hours: number }>`
      SELECT start_time, duration_hours FROM bookings
      WHERE booking_date = ${body.date}
        AND status NOT IN ('CANCELLED', 'REJECTED')
    `;
    const startMinutes = Number(body.slot.slice(0, 2)) * 60 + Number(body.slot.slice(3));
    const overlaps = existing.rows.some((booking) => {
      const bookingStart = Number(booking.start_time.slice(0, 2)) * 60 + Number(booking.start_time.slice(3));
      return startMinutes < bookingStart + booking.duration_hours * 60 && bookingStart < startMinutes + duration * 60;
    });
    if (overlaps) {
      return NextResponse.json({ error: "That slot is no longer available." }, { status: 409 });
    }

    const booking = await sql<{ id: number }>`
      INSERT INTO bookings (room_id, booking_date, start_time, duration_hours, contact_email, status)
      VALUES (${roomId}, ${body.date}, ${body.slot}, ${duration}, ${body.email.toLowerCase()}, 'PENDING_REVIEW')
      RETURNING id
    `;
    const bookingRef = `TBR-${String(booking.rows[0].id).padStart(6, "0")}`;
    return NextResponse.json({ ok: true, bookingRef, amount: 180 * duration, status: "PENDING_REVIEW" });
  } catch (error) {
    console.error("Booking request failed:", error);
    return NextResponse.json({ error: "Booking service is not configured or is temporarily unavailable. Please try again later." }, { status: 503 });
  }
}
