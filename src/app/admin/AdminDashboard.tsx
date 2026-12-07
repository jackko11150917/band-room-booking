"use client";

import { useMemo, useState } from "react";
import {
  type BookingRecord,
  calculateAmount,
  formatBookingRef,
  formatDateZh,
  formatTimeRange,
  isPendingStatus,
} from "@/lib/booking";
import { StatusBadge } from "@/components/StatusBadge";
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
    <div className="mt-6 space-y-5">
      {/* KPI Strip */}
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div
          className={`rounded-lg border p-4 ${
            stats.pending > 0
              ? "border-[#F59E0B]/45 bg-[#FFFBEB]"
              : "border-[#D8DCD5] bg-white"
          }`}
        >
          <dt className="text-xs font-medium text-[#5F6560]">待核實付款</dt>
          <dd className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#B45309] tabular-nums">
            {stats.pending}
          </dd>
          <p className="mt-1 text-[11px] text-[#6F7570]">
            請核對 PayMe 備註編號
          </p>
        </div>

        <div className="rounded-lg border border-[#D8DCD5] bg-white p-4">
          <dt className="text-xs font-medium text-[#5F6560]">今日有效預約</dt>
          <dd className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#141615] tabular-nums">
            {stats.today}
          </dd>
          <p className="mt-1 font-[family-name:var(--font-mono)] text-[11px] text-[#6F7570] tabular-nums">
            {todayHk}
          </p>
        </div>

        <div className="rounded-lg border border-[#D8DCD5] bg-white p-4">
          <dt className="text-xs font-medium text-[#5F6560]">已確認預約</dt>
          <dd className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#15803D] tabular-nums">
            {stats.confirmed}
          </dd>
          <p className="mt-1 text-[11px] text-[#6F7570]">最近 100 筆紀錄</p>
        </div>

        <div className="rounded-lg border border-[#D8DCD5] bg-white p-4">
          <dt className="text-xs font-medium text-[#5F6560]">已確認總收入</dt>
          <dd className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#141615] tabular-nums">
            <span className="mr-1 text-sm font-semibold text-[#5F6560]">
              HK$
            </span>
            {stats.confirmedRevenue.toLocaleString("en-US")}
          </dd>
          <p className="mt-1 text-[11px] text-[#6F7570]">以已確認時數計算</p>
        </div>
      </dl>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#D8DCD5] bg-white p-3.5 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-[#141615] bg-[#141615] text-white"
                    : "border-[#D8DCD5] bg-[#F8F9F7] text-[#4E534F] hover:border-[#141615] hover:text-[#141615]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] tabular-nums ${
                    active
                      ? "bg-white/15 text-white"
                      : "bg-[#E9EBE6] text-[#5F6560]"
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
            className="w-full rounded-md border border-[#C6CBC2] bg-[#F8F9F7] px-3.5 py-2 text-xs text-[#141615] outline-none placeholder:text-[#8C928D] focus:border-[#1D4ED8] focus:bg-white"
          />
        </div>
      </div>

      {/* Booking List */}
      {filteredBookings.length === 0 ? (
        <div className="rounded-lg border border-[#D8DCD5] bg-white px-6 py-12 text-center text-sm text-[#5F6560]">
          {bookings.length === 0
            ? "暫時未有任何預約紀錄。"
            : "搵唔到符合條件嘅預約。"}
        </div>
      ) : (
        <div className="divide-y divide-[#D8DCD5] overflow-hidden rounded-lg border border-[#D8DCD5] bg-white">
          {filteredBookings.map((booking) => {
            const ref = formatBookingRef(booking.id);
            const amount = calculateAmount(booking.duration_hours);
            const waHref = booking.contact_phone
              ? buildWhatsAppHref(booking.contact_phone)
              : null;

            return (
              <article key={booking.id} className="p-4 sm:p-5">
                <div className="grid gap-4 lg:grid-cols-[1.15fr_1.25fr_auto] lg:items-center">
                  {/* Ref, Date, Time, Amount */}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-[family-name:var(--font-mono)] text-sm font-semibold text-[#1D4ED8] tabular-nums">
                        {ref}
                      </span>
                      <StatusBadge status={booking.status} />
                      <span className="rounded bg-[#E9EBE6] px-2 py-0.5 font-[family-name:var(--font-mono)] text-xs font-semibold text-[#141615] tabular-nums">
                        HK${amount}
                      </span>
                    </div>

                    <p className="mt-2 text-sm font-bold text-[#141615] tabular-nums">
                      {booking.booking_date}（{formatDateZh(booking.booking_date)}）
                    </p>
                    <p className="mt-0.5 font-[family-name:var(--font-mono)] text-xs text-[#4E534F] tabular-nums">
                      {formatTimeRange(booking.start_time, booking.duration_hours)}{" "}
                      （{booking.duration_hours} 小時）
                    </p>
                  </div>

                  {/* Customer Contact Details */}
                  <div className="space-y-1 text-xs">
                    {booking.contact_name && (
                      <p className="text-sm font-semibold text-[#141615]">
                        {booking.contact_name}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#5F6560]">
                      <a
                        href={`mailto:${booking.contact_email}`}
                        className="break-all transition hover:text-[#1D4ED8]"
                      >
                        {booking.contact_email}
                      </a>
                      {booking.contact_phone && (
                        <span className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)]">
                          <a
                            href={`tel:${booking.contact_phone.replace(/\s+/g, "")}`}
                            className="font-medium text-[#141615] transition hover:text-[#1D4ED8]"
                          >
                            {booking.contact_phone}
                          </a>
                          {waHref && (
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded border border-[#15803D]/35 bg-[#ECFDF3] px-1.5 py-0.5 font-sans text-[10px] font-semibold text-[#15803D] transition hover:bg-[#DCFCE7]"
                            >
                              WhatsApp
                            </a>
                          )}
                        </span>
                      )}
                    </div>
                    {booking.notes && (
                      <p className="mt-1 rounded bg-[#F8F9F7] px-2.5 py-1.5 text-[11px] leading-5 text-[#4E534F]">
                        備註：{booking.notes}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="border-t border-[#E9EBE6] pt-3 lg:border-t-0 lg:pt-0">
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
