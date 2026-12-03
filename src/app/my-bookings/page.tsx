import Link from "next/link";
import { getServerSession } from "next-auth";
import { sql } from "@vercel/postgres";
import { authOptions } from "@/lib/auth";
import { ensureSchema } from "@/lib/db";
import {
  type BookingRecord,
  calculateAmount,
  formatBookingRef,
  formatDateZh,
  formatTimeRange,
  getPayMePaymentUrl,
  getStatusMeta,
} from "@/lib/booking";
import { Navbar } from "@/components/Navbar";
import { LoginButton } from "@/app/login/LoginButton";
import { MyBookingCancelButton } from "./MyBookingCancelButton";

export const instant = false;

export default async function MyBookingsPage() {
  const session = await getServerSession(authOptions);
  const userEmail = session?.user?.email?.toLowerCase();

  if (!userEmail) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar showSectionLinks={false} />
        <main className="grid flex-1 place-items-center px-5 py-16">
          <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-[#1b1b17] p-8 shadow-[0_24px_70px_rgba(0,0,0,0.45)] sm:p-10">
            <p className="text-xs font-bold tracking-[0.25em] text-[#f4ba3b]">
              我的預約
            </p>
            <h1 className="mt-3 text-3xl font-black">登入即可查看預約紀錄</h1>
            <p className="mt-3 text-sm leading-6 text-[#aaa69c]">
              使用你預約時填寫嘅 Google 電郵登入，即可即時查看付款核實狀態及預約紀錄。
            </p>
            <div className="mt-8">
              <LoginButton callbackUrl="/my-bookings" />
            </div>
            <Link
              href="/#book"
              className="mt-6 block text-center text-xs font-bold text-[#aaa69c] underline underline-offset-4 transition hover:text-[#f5f0e8]"
            >
              返回預約時間表
            </Link>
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
      WHERE LOWER(contact_email) = ${userEmail}
      ORDER BY booking_date DESC, start_time DESC
      LIMIT 50
    `;
    bookings = result.rows;
  } catch (error) {
    console.error("Failed to load user bookings:", error);
    databaseError = "暫時未能讀取你嘅預約紀錄，請稍後再試。";
  }

  const payMePaymentUrl = getPayMePaymentUrl();
  const pendingCount = bookings.filter((b) => getStatusMeta(b.status).isPending).length;
  const confirmedCount = bookings.filter((b) => b.status === "CONFIRMED").length;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar showSectionLinks={false} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 lg:px-10 lg:py-14">
        <header className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.25em] text-[#f4ba3b]">
              MY BOOKINGS
            </p>
            <h1 className="mt-2 text-3xl font-black sm:text-4xl">我的預約</h1>
            <p className="mt-2 text-sm text-[#aaa69c]">
              帳戶電郵：{userEmail}
            </p>
          </div>

          <Link
            href="/#book"
            className="inline-flex items-center justify-center rounded-full bg-[#f4ba3b] px-6 py-3 text-xs font-black text-[#11110f] transition hover:bg-[#f7c85c]"
          >
            + 預約新時段
          </Link>
        </header>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-white/10 bg-[#1b1b17] p-4">
            <p className="text-[11px] font-bold text-[#8f8b81]">全部預約</p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-black">
              {bookings.length}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#1b1b17] p-4">
            <p className="text-[11px] font-bold text-[#8f8b81]">待核實付款</p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-black text-[#f4ba3b]">
              {pendingCount}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#1b1b17] p-4">
            <p className="text-[11px] font-bold text-[#8f8b81]">已確認</p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-black text-[#9db7a5]">
              {confirmedCount}
            </p>
          </div>
        </div>

        {databaseError ? (
          <div className="mt-8 rounded-2xl border border-[#e56a45]/40 bg-[#e56a45]/10 p-6 text-sm text-[#f2b09a]">
            {databaseError}
          </div>
        ) : bookings.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-white/10 bg-[#1b1b17] p-12 text-center">
            <p className="text-lg font-black">暫時未有預約紀錄</p>
            <p className="mt-2 text-sm text-[#aaa69c]">
              使用 {userEmail} 提交預約後，所有紀錄都會喺呢度自動顯示。
            </p>
            <Link
              href="/#book"
              className="mt-6 inline-flex rounded-full bg-[#f4ba3b] px-6 py-3.5 text-xs font-black text-[#11110f] transition hover:bg-[#f7c85c]"
            >
              立即去揀時段 →
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {bookings.map((booking) => {
              const ref = formatBookingRef(booking.id);
              const meta = getStatusMeta(booking.status);
              const amount = calculateAmount(booking.duration_hours);
              const badgeStyle =
                meta.tone === "confirmed"
                  ? "border-[#9db7a5]/40 bg-[#9db7a5]/10 text-[#c9e2d1]"
                  : meta.tone === "rejected"
                    ? "border-[#e56a45]/40 bg-[#e56a45]/10 text-[#f2b09a]"
                    : meta.tone === "cancelled"
                      ? "border-white/15 bg-white/[0.04] text-[#8f8b81]"
                      : "border-[#f4ba3b]/40 bg-[#f4ba3b]/10 text-[#f4ba3b]";

              return (
                <article
                  key={booking.id}
                  className="rounded-2xl border border-white/10 bg-[#1b1b17] p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-[family-name:var(--font-mono)] text-sm font-bold text-[#f4ba3b]">
                          {ref}
                        </span>
                        <span
                          className={`rounded-full border px-3 py-0.5 text-[11px] font-bold ${badgeStyle}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <p className="mt-2 text-lg font-black">
                        {booking.booking_date}（{formatDateZh(booking.booking_date)}）
                      </p>
                      <p className="mt-1 font-[family-name:var(--font-mono)] text-sm text-[#cfcabe]">
                        {formatTimeRange(booking.start_time, booking.duration_hours)} ·{" "}
                        {booking.duration_hours} 小時
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-[11px] text-[#8f8b81]">費用</p>
                      <p className="font-[family-name:var(--font-display)] text-2xl font-black text-[#f5f0e8]">
                        HK${amount}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="space-y-1 text-xs text-[#aaa69c]">
                      {(booking.contact_name || booking.contact_phone) && (
                        <p>
                          聯絡人：
                          <span className="text-[#f5f0e8]">
                            {[booking.contact_name, booking.contact_phone]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        </p>
                      )}
                      {booking.notes && (
                        <p>
                          備註：<span className="text-[#cfcabe]">{booking.notes}</span>
                        </p>
                      )}
                    </div>

                    {meta.isPending && (
                      <div className="flex flex-wrap items-center gap-2.5">
                        {payMePaymentUrl && (
                          <a
                            href={payMePaymentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-full bg-[#f4ba3b] px-4 py-2 text-xs font-black text-[#11110f] transition hover:bg-[#f7c85c]"
                          >
                            前往 PayMe 付款 ↗
                          </a>
                        )}
                        <MyBookingCancelButton id={booking.id} />
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
