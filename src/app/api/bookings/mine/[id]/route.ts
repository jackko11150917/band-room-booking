import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { sql } from "@vercel/postgres";
import { authOptions } from "@/lib/auth";
import { ensureSchema } from "@/lib/db";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getServerSession(authOptions);
  const userEmail = session?.user?.email?.toLowerCase();
  if (!userEmail) {
    return NextResponse.json({ error: "請先登入帳戶。" }, { status: 401 });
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

  if (body.action !== "cancel") {
    return NextResponse.json({ error: "不支援此操作。" }, { status: 400 });
  }

  try {
    await ensureSchema();
    const result = await sql<{ id: number }>`
      UPDATE bookings
      SET status = 'CANCELLED'
      WHERE id = ${Number(id)}
        AND LOWER(contact_email) = ${userEmail}
        AND status IN ('PENDING_REVIEW', 'PENDING', 'AWAITING_PAYMENT')
      RETURNING id
    `;

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: "只可取消自己名下「待核實付款」嘅預約。如需更改已確認預約，請聯絡管理員。" },
        { status: 409 },
      );
    }

    return NextResponse.json({ ok: true, status: "CANCELLED" });
  } catch (error) {
    console.error("User booking cancellation failed:", error);
    return NextResponse.json(
      { error: "取消預約失敗，請稍後再試。" },
      { status: 500 },
    );
  }
}
