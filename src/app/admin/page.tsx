import Link from "next/link";
import { getServerSession } from "next-auth";
import { sql } from "@vercel/postgres";
import { authOptions } from "@/lib/auth";
import { ensureSchema } from "@/lib/db";
import { type BookingRecord, getHongKongNow } from "@/lib/booking";
import { Navbar } from "@/components/Navbar";
import { AdminLogin } from "./AdminLogin";
import { AdminDashboard } from "./AdminDashboard";

export const instant = false;

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!session) return <AdminLogin />;

  if (!session.user.isAdmin) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar showSectionLinks={false} />
        <main className="grid flex-1 place-items-center px-5 py-16">
          <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-[#1b1b17] p-8 text-center shadow-[0_24px_70px_rgba(0,0,0,0.45)] sm:p-10">
            <p className="text-xs font-bold tracking-[0.25em] text-[#e56a45]">
              權限受限
            </p>
            <h1 className="mt-3 text-3xl font-black">你暫時未有後台權限</h1>
            <p className="mt-3 text-sm leading-6 text-[#aaa69c]">
              你已使用 {session.user.email} 登入。請管理員喺環境變數{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-[#f5f0e8]">
                ADMIN_EMAILS
              </code>{" "}
              加入你嘅帳戶電郵。
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/my-bookings"
                className="rounded-full bg-[#f4ba3b] px-6 py-3.5 text-xs font-black text-[#11110f]"
              >
                前往我的預約
              </Link>
              <Link
                href="/"
                className="rounded-full border border-white/15 px-6 py-3.5 text-xs font-bold text-[#cfcabe]"
              >
                返回預約頁面
              </Link>
            </div>
          </div>
        </main>
      </div>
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

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 lg:px-10 lg:py-12">
        <header className="flex flex-col justify-between gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.25em] text-[#f4ba3b]">
              TINY BAND ROOM / 管理後台
            </p>
            <h1 className="mt-2 text-3xl font-black sm:text-4xl">Booking 管理</h1>
            <p className="mt-2 text-sm text-[#aaa69c]">
              管理員：{session.user.email}
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-white/15 px-5 py-2.5 text-xs font-bold tracking-[0.08em] text-[#cfcabe] transition hover:border-[#f4ba3b] hover:text-[#f4ba3b]"
          >
            返回預約網站
          </Link>
        </header>

        {databaseError ? (
          <div className="mt-8 rounded-2xl border border-[#e56a45]/40 bg-[#e56a45]/10 p-6 text-sm text-[#f2b09a]">
            {databaseError}
          </div>
        ) : (
          <AdminDashboard bookings={bookings} todayHk={todayHk} />
        )}
      </main>
    </div>
  );
}
