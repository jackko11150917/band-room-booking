import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { sql } from "@vercel/postgres";
import { Resend } from "resend";
import { authOptions } from "@/lib/auth";
import { ensureSchema } from "@/lib/db";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getServerSession(authOptions);
  if (!session?.user.isAdmin) return NextResponse.json({ error: "只有管理員可以處理 booking。" }, { status: 403 });

  const { id } = await context.params;
  if (!/^\d+$/.test(id)) return NextResponse.json({ error: "Booking 編號無效。" }, { status: 400 });
  const body = await request.json() as { action?: string };
  if (body.action !== "confirm" && body.action !== "reject") {
    return NextResponse.json({ error: "請選擇確認或拒絕 booking。" }, { status: 400 });
  }

  try {
    await ensureSchema();
    const status = body.action === "confirm" ? "CONFIRMED" : "REJECTED";
    const result = await sql<{
      contact_email: string;
      booking_date: string;
      start_time: string;
      duration_hours: number;
    }>`
      UPDATE bookings
      SET status = ${status}, confirmed_at = CASE WHEN ${status} = 'CONFIRMED' THEN NOW() ELSE confirmed_at END
      WHERE id = ${Number(id)} AND status IN ('PENDING_REVIEW', 'PENDING', 'AWAITING_PAYMENT')
      RETURNING contact_email, booking_date::text, start_time, duration_hours
    `;
    const booking = result.rows[0];
    if (!booking) return NextResponse.json({ error: "Booking 不存在或已經處理。" }, { status: 409 });

    let emailWarning: string | undefined;
    if (process.env.RESEND_API_KEY) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        const confirmed = status === "CONFIRMED";
        const response = await resend.emails.send({
          from: process.env.EMAIL_FROM ?? "Tiny Band Room <onboarding@resend.dev>",
          to: booking.contact_email,
          subject: confirmed ? "Tiny Band Room 預約已確認" : "Tiny Band Room 預約未能確認",
          html: confirmed
            ? `<p>你嘅 Tiny Band Room 預約已確認。</p><p>日期：${booking.booking_date}<br>時間：${booking.start_time}<br>時數：${booking.duration_hours} 小時</p>`
            : `<p>未能確認你嘅 Tiny Band Room 預約（${booking.booking_date} ${booking.start_time}）。請聯絡我們安排退款或查詢。</p>`,
        });
        if (response.error) throw new Error(response.error.message);
      } catch (error) {
        console.error("Booking status email failed:", error);
        emailWarning = "Booking 狀態已更新，但通知 email 未能寄出。";
      }
    } else {
      emailWarning = "Booking 狀態已更新；未設定 RESEND_API_KEY，所以未有寄出通知 email。";
    }

    return NextResponse.json({ ok: true, status, emailWarning });
  } catch (error) {
    console.error("Admin booking update failed:", error);
    return NextResponse.json({ error: "更新 booking 失敗，請稍後再試。" }, { status: 500 });
  }
}
