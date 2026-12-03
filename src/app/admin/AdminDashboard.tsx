"use client";

import { useMemo, useState } from "react";
import {
  type BookingRecord,
  calculateAmount,
  formatBookingRef,
  formatDateZh,
  formatTimeRange,
  getStatusMeta,
  isPendingStatus,
} from "@/lib/booking";
import { BookingActions } from "./BookingActions";

type FilterTab = "all" | "pending" | "confirmed" | "closed";

function buildWhatsAppHref(phone: string): string | null {
  const digits = phone.replace(/[^\d]/g, "");
  if (digits.length === 8) return `https://wa.me/852${digits}`;
  if (digits.length >= 9 && digits.length <= 15) return `https://wa.me/${digits}`;
  return null;
}

export function AdminDashboard({
  bookings,
  todayHk,
}: {
  bookings: BookingRecord[];
  todayHk: string;
}) {
  const [filter, setFilter] = useState<FilterTab>("all");
  const [query, setQuery] = useState("");

  const stats = useMemo(() => {
    let pending = 0;
    let today = 0;
    let confirmed = 0;
    let confirmedRevenue = 0;
    let closed = 0;

    for (const booking of bookings) {
      if (isPendingStatus(booking.status)) {
        pending += 1;
      } else if (booking.status === "CONFIRMED") {
        confirmed += 1;
        confirmedRevenue += calculateAmount(booking.duration_hours);
      } else {
        closed += 1;
      }

      if (
        booking.booking_date === todayHk &&
        booking.status !== "REJECTED" &&
        booking.status !== "CANCELLED"
      ) {
        today += 1;
      }
    }

    return { pending, today, confirmed, confirmedRevenue, closed };
  }, [bookings, todayHk]);

  const filteredBookings = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return bookings.filter((booking) => {
      if (filter === "pending" && !isPendingStatus(booking.status)) return false;
      if (filter === "confirmed" && booking.status !== "CONFIRMED") return false;
      if (
        filter === "closed" &&
        booking.status !== "REJECTED" &&
        booking.status !== "CANCELLED"
      ) {
        return false;
      }

      if (!keyword) return true;
      const haystack = [
        formatBookingRef(booking.id),
        booking.booking_date,
        booking.start_time,
        booking.contact_email,
        booking.contact_name ?? "",
        booking.contact_phone ?? "",
        booking.notes ?? "",
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(keyword);
    });
  }, [bookings, filter, query]);

  const tabs: { id: FilterTab; label: string; count: number }[] = [
    { id: "all", label: "全部", count: bookings.length },
    { id: "pending", label: "待核實付款", count: stats.pending },
    { id: "confirmed", label: "已確認", count: stats.confirmed },
    { id: "closed", label: "已拒絕 / 取消", count: stats.closed },
  ];

  return (
    <div className="mt-8 space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div
          className={`rounded-2xl border p-5 ${
            stats.pending > 0
              ? "border-[#f4ba3b]/40 bg-[#f4ba3b]/[0.08]"
              : "border-white/10 bg-[#1b1b17]"
          }`}
        >
          <p className="text-xs font-bold text-[#aaa69c]">待核實付款</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-black text-[#f4ba3b]">
            {stats.pending}
          </p>
          <p className="mt-1 text-[11px] text-[#8f8b81]">請核對 PayMe 備註編號</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#1b1b17] p-5">
          <p className="text-xs font-bold text-[#aaa69c]">今日有效預約</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-black text-[#f5f0e8]">
            {stats.today}
          </p>
          <p className="mt-1 font-[family-name:var(--font-mono)] text-[11px] text-[#8f8b81]">
            {todayHk}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#1b1b17] p-5">
          <p className="text-xs font-bold text-[#aaa69c]">已確認預約</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-black text-[#9db7a5]">
            {stats.confirmed}
          </p>
          <p className="mt-1 text-[11px] text-[#8f8b81]">最近 100 筆紀錄</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#1b1b17] p-5">
          <p className="text-xs font-bold text-[#aaa69c]">已確認總收入</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-black text-[#f5f0e8]">
            <span className="mr-1 text-base font-bold text-[#f4ba3b]">HK$</span>
            {stats.confirmedRevenue.toLocaleString("en-US")}
          </p>
          <p className="mt-1 text-[11px] text-[#8f8b81]">以已確認時數計算</p>
        </div>
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#1b1b17] p-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${
                  active
                    ? "border-[#f4ba3b] bg-[#f4ba3b] text-[#11110f]"
                    : "border-white/10 bg-[#141411] text-[#cfcabe] hover:border-white/25"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] ${
                    active ? "bg-[#11110f]/15 text-[#11110f]" : "bg-white/[0.06] text-[#aaa69c]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="w-full lg:w-72">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜尋編號、姓名、電話、電郵或日期..."
            className="w-full rounded-xl border border-white/10 bg-[#131310] px-4 py-2.5 text-xs text-[#f5f0e8] outline-none placeholder:text-[#6d6a62] focus:border-[#f4ba3b]"
          />
        </div>
      </div>

      {/* Booking Cards */}
      {filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#1b1b17] px-6 py-14 text-center text-sm text-[#aaa69c]">
          {bookings.length === 0
            ? "暫時未有任何 booking 紀錄。"
            : "搵唔到符合條件嘅 booking。"}
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredBookings.map((booking) => {
            const ref = formatBookingRef(booking.id);
            const meta = getStatusMeta(booking.status);
            const amount = calculateAmount(booking.duration_hours);
            const waHref = booking.contact_phone
              ? buildWhatsAppHref(booking.contact_phone)
              : null;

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
                className="rounded-2xl border border-white/10 bg-[#1b1b17] p-5 transition hover:border-white/15"
              >
                <div className="grid gap-5 lg:grid-cols-[1.2fr_1.2fr_auto] lg:items-center">
                  {/* Ref, Date, Time, Amount */}
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-[family-name:var(--font-mono)] text-sm font-bold text-[#f4ba3b]">
                        {ref}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeStyle}`}
                      >
                        {meta.label}
                      </span>
                      <span className="rounded-full border border-white/10 bg-[#141411] px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-xs font-bold text-[#f5f0e8]">
                        HK${amount}
                      </span>
                    </div>

                    <p className="mt-2.5 text-base font-black text-[#f5f0e8]">
                      {booking.booking_date}（{formatDateZh(booking.booking_date)}）
                    </p>
                    <p className="mt-0.5 font-[family-name:var(--font-mono)] text-xs text-[#cfcabe]">
                      {formatTimeRange(booking.start_time, booking.duration_hours)} ·{" "}
                      {booking.duration_hours} 小時
                    </p>
                  </div>

                  {/* Customer Contact Details */}
                  <div className="space-y-1.5 text-xs">
                    {booking.contact_name && (
                      <p className="text-sm font-bold text-[#f5f0e8]">
                        {booking.contact_name}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#aaa69c]">
                      <a
                        href={`mailto:${booking.contact_email}`}
                        className="break-all transition hover:text-[#f4ba3b]"
                      >
                        {booking.contact_email}
                      </a>
                      {booking.contact_phone && (
                        <span className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)]">
                          <a
                            href={`tel:${booking.contact_phone.replace(/\s+/g, "")}`}
                            className="text-[#f5f0e8] transition hover:text-[#f4ba3b]"
                          >
                            {booking.contact_phone}
                          </a>
                          {waHref && (
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-md border border-[#9db7a5]/35 bg-[#9db7a5]/10 px-2 py-0.5 font-sans text-[10px] font-bold text-[#c9e2d1] transition hover:bg-[#9db7a5]/20"
                            >
                              WhatsApp ↗
                            </a>
                          )}
                        </span>
                      )}
                    </div>
                    {booking.notes && (
                      <p className="rounded-lg bg-[#141411] px-3 py-2 text-[11px] leading-5 text-[#cfcabe]">
                        備註：{booking.notes}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="border-t border-white/[0.08] pt-4 lg:border-t-0 lg:pt-0">
                    <BookingActions id={booking.id} status={booking.status} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
