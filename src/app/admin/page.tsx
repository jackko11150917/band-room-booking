import Link from "next/link";
import { getServerSession } from "next-auth";
import { sql } from "@vercel/postgres";
import { authOptions } from "@/lib/auth";
import { ensureSchema } from "@/lib/db";
import { type BookingRecord, getHongKongNow } from "@/lib/booking";
import { AuthGateCard } from "@/components/AuthGateCard";
import { Navbar } from "@/components/Navbar";
import { AdminLogin } from "./AdminLogin";
import { AdminDashboard } from "./AdminDashboard";

export const instant = false;

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!session) return <AdminLogin />;

  if (!session.user.isAdmin) {
    return (
      <AuthGateCard
        title="未有後台權限"
        description={
          <>
            你已使用{" "}
            <strong className="font-semibold text-[#141615]">
              {session.user.email}
            </strong>{" "}
            登入。請管理員喺環境變數{" "}
            <code className="rounded bg-[#E9EBE6] px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-xs text-[#141615]">
              ADMIN_EMAILS
            </code>{" "}
            加入你嘅帳戶電郵。
          </>
        }
      >
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/my-bookings"
            className="flex-1 rounded-md bg-[#1D4ED8] px-4 py-2.5 text-center text-xs font-semibold text-white transition hover:bg-[#1E40AF]"
          >
            前往我的預約
          </Link>
          <Link
            href="/"
            className="flex-1 rounded-md border border-[#C6CBC2] bg-white px-4 py-2.5 text-center text-xs font-semibold text-[#141615] transition hover:border-[#141615]"
          >
            返回預約頁面
          </Link>
        </div>
      </AuthGateCard>
    );
  }

  let bookings: BookingRecord[] = [];
  let databaseError = "";
  try {
    await ensureSchema();
    const result = await sql<BookingRecord>`
      SELECT
        id,
        room_id,
        booking_date::text,
        start_time,
        duration_hours,
        contact_email,
        contact_name,
        contact_phone,
        notes,
        status,
        created_at::text,
        confirmed_at::text
      FROM bookings
      ORDER BY booking_date DESC, start_time DESC
      LIMIT 100
    `;
    bookings = result.rows;
  } catch (error) {
    console.error("Admin dashboard failed to load bookings:", error);
    databaseError =
      "無法連接 booking database。請確認 Vercel 已加入 POSTGRES_URL，然後重新部署。";
  }

  const todayHk = getHongKongNow().date;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar showSectionLinks={false} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <header className="flex flex-col justify-between gap-4 border-b border-[#D8DCD5] pb-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-[#141615] sm:text-3xl">
              預約管理後台
            </h1>
            <p className="mt-1 text-sm text-[#5F6560]">
              管理員：{session.user.email}
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-[#C6CBC2] bg-white px-4 py-2 text-xs font-semibold text-[#141615] transition hover:border-[#141615]"
          >
            返回預約網站
          </Link>
        </header>

        {databaseError ? (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-[#C83E2B]/35 bg-[#FEF2F2] p-5 text-sm text-[#991B1B]"
          >
            {databaseError}
          </div>
        ) : (
          <AdminDashboard bookings={bookings} todayHk={todayHk} />
        )}
      </main>
    </div>
  );
}
