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
import { AuthGateCard } from "@/components/AuthGateCard";
import { Navbar } from "@/components/Navbar";
import { StatusBadge } from "@/components/StatusBadge";
import { LoginButton } from "@/app/login/LoginButton";
import { MyBookingCancelButton } from "./MyBookingCancelButton";

export const instant = false;

export default async function MyBookingsPage() {
  const session = await getServerSession(authOptions);
  const userEmail = session?.user?.email?.toLowerCase();

  if (!userEmail) {
    return (
      <AuthGateCard
        title="登入查看預約紀錄"
        description="使用你預約時填寫嘅 Google 電郵登入，即可即時查看付款核實狀態及過往預約紀錄。"
        footer={
          <Link
            href="/#book"
            className="block text-center text-xs font-medium text-[#5F6560] underline underline-offset-4 transition hover:text-[#141615]"
          >
            返回預約時間表
          </Link>
        }
      >
        <LoginButton callbackUrl="/my-bookings" />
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
  const pendingCount = bookings.filter(
    (b) => getStatusMeta(b.status).isPending,
  ).length;
  const confirmedCount = bookings.filter((b) => b.status === "CONFIRMED").length;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar showSectionLinks={false} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <header className="flex flex-col justify-between gap-4 border-b border-[#D8DCD5] pb-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-[#141615] sm:text-3xl">
              我的預約
            </h1>
            <p className="mt-1 text-sm text-[#5F6560]">帳戶電郵：{userEmail}</p>
          </div>

          <Link
            href="/#book"
            className="inline-flex items-center justify-center rounded-md bg-[#1D4ED8] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1E40AF]"
          >
            預約新時段
          </Link>
        </header>

        <dl className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-lg border border-[#D8DCD5] bg-white p-4">
            <dt className="text-xs font-medium text-[#5F6560]">全部預約</dt>
            <dd className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#141615] tabular-nums">
              {bookings.length}
            </dd>
          </div>
          <div className="rounded-lg border border-[#D8DCD5] bg-white p-4">
            <dt className="text-xs font-medium text-[#5F6560]">待核實付款</dt>
            <dd className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#B45309] tabular-nums">
              {pendingCount}
            </dd>
          </div>
          <div className="rounded-lg border border-[#D8DCD5] bg-white p-4">
            <dt className="text-xs font-medium text-[#5F6560]">已確認</dt>
            <dd className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#15803D] tabular-nums">
              {confirmedCount}
            </dd>
          </div>
        </dl>

        {databaseError ? (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-[#C83E2B]/35 bg-[#FEF2F2] p-5 text-sm text-[#991B1B]"
          >
            {databaseError}
          </div>
        ) : bookings.length === 0 ? (
          <div className="mt-6 rounded-lg border border-[#D8DCD5] bg-white px-6 py-12 text-center">
            <p className="text-base font-bold text-[#141615]">暫時未有預約紀錄</p>
            <p className="mt-1.5 text-sm text-[#5F6560]">
              使用 {userEmail} 提交預約後，所有紀錄都會喺呢度自動顯示。
            </p>
            <Link
              href="/#book"
              className="mt-5 inline-flex rounded-md bg-[#1D4ED8] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1E40AF]"
            >
              前往預約時間表
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {bookings.map((booking) => {
              const ref = formatBookingRef(booking.id);
              const meta = getStatusMeta(booking.status);
              const amount = calculateAmount(booking.duration_hours);

              return (
                <article
                  key={booking.id}
                  className="rounded-lg border border-[#D8DCD5] bg-white p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E9EBE6] pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-[family-name:var(--font-mono)] text-sm font-semibold text-[#1D4ED8] tabular-nums">
                          {ref}
                        </span>
                        <StatusBadge status={booking.status} />
                      </div>
                      <p className="mt-2 text-base font-bold text-[#141615] tabular-nums">
                        {booking.booking_date}（{formatDateZh(booking.booking_date)}）
                      </p>
                      <p className="mt-0.5 font-[family-name:var(--font-mono)] text-xs text-[#4E534F] tabular-nums">
                        {formatTimeRange(
                          booking.start_time,
                          booking.duration_hours,
                        )}{" "}
                        （{booking.duration_hours} 小時）
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-[#6F7570]">費用</p>
                      <p className="font-[family-name:var(--font-display)] text-xl font-bold text-[#141615] tabular-nums">
                        HK${amount}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="space-y-1 text-xs text-[#5F6560]">
                      {(booking.contact_name || booking.contact_phone) && (
                        <p>
                          聯絡人：
                          <span className="font-medium text-[#141615]">
                            {[booking.contact_name, booking.contact_phone]
                              .filter(Boolean)
                              .join(" / ")}
                          </span>
                        </p>
                      )}
                      {booking.notes && (
                        <p>
                          備註：
                          <span className="text-[#4E534F]">{booking.notes}</span>
                        </p>
                      )}
                    </div>

                    {meta.isPending && (
                      <div className="flex flex-wrap items-center gap-2">
                        {payMePaymentUrl && (
                          <a
                            href={payMePaymentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-md bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1E40AF]"
                          >
                            打開 PayMe 付款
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
