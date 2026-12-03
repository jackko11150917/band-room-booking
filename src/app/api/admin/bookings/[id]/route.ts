import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { sql } from "@vercel/postgres";
import { authOptions } from "@/lib/auth";
import { ensureSchema } from "@/lib/db";
import { sendBookingStatusEmail } from "@/lib/email";

type RouteContext = { params: Promise<{ id: string }> };

type AdminAction = "confirm" | "reject" | "cancel";

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getServerSession(authOptions);
  if (!session?.user.isAdmin) {
    return NextResponse.json(
      { error: "只有管理員可以處理 booking。" },
      { status: 403 },
    );
  }

  const { id } = await context.params;
  if (!/^\d+$/.test(id)) {
    return NextResponse.json({ error: "Booking 編號無效。" }, { status: 400 });
  }

  let body: { action?: string };
  try {
    body = (await request.json()) as { action?: string };
  } catch {
    return NextResponse.json({ error: "請求格式無效。" }, { status: 400 });
  }

  if (
    body.action !== "confirm" &&
    body.action !== "reject" &&
    body.action !== "cancel"
  ) {
    return NextResponse.json(
      { error: "請選擇確認、拒絕或取消 booking。" },
      { status: 400 },
    );
  }

  const action: AdminAction = body.action;
  const nextStatus =
    action === "confirm"
      ? "CONFIRMED"
      : action === "reject"
        ? "REJECTED"
        : "CANCELLED";

  try {
    await ensureSchema();
    const result =
      action === "cancel"
        ? await sql<{
            id: number;
            contact_email: string;
            contact_name: string | null;
            booking_date: string;
            start_time: string;
            duration_hours: number;
          }>`
            UPDATE bookings
            SET status = 'CANCELLED'
            WHERE id = ${Number(id)} AND status IN ('CONFIRMED', 'PENDING_REVIEW', 'PENDING', 'AWAITING_PAYMENT')
            RETURNING id, contact_email, contact_name, booking_date::text, start_time, duration_hours
          `
        : await sql<{
            id: number;
            contact_email: string;
            contact_name: string | null;
            booking_date: string;
            start_time: string;
            duration_hours: number;
          }>`
            UPDATE bookings
            SET status = ${nextStatus},
                confirmed_at = CASE WHEN ${nextStatus} = 'CONFIRMED' THEN NOW() ELSE confirmed_at END
            WHERE id = ${Number(id)} AND status IN ('PENDING_REVIEW', 'PENDING', 'AWAITING_PAYMENT')
            RETURNING id, contact_email, contact_name, booking_date::text, start_time, duration_hours
          `;

    const booking = result.rows[0];
    if (!booking) {
      return NextResponse.json(
        { error: "Booking 不存在或已經處理。" },
        { status: 409 },
      );
    }

    const emailWarning = await sendBookingStatusEmail(
      {
        id: booking.id,
        bookingDate: booking.booking_date,
        startTime: booking.start_time,
        durationHours: booking.duration_hours,
        contactEmail: booking.contact_email,
        contactName: booking.contact_name,
      },
      nextStatus,
    );

    return NextResponse.json({ ok: true, status: nextStatus, emailWarning });
  } catch (error) {
    console.error("Admin booking update failed:", error);
    return NextResponse.json(
      { error: "更新 booking 失敗，請稍後再試。" },
      { status: 500 },
    );
  }
}
