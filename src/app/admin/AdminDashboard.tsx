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
              ? "border-pending-border bg-pending-soft"
              : "border-border bg-surface"
          }`}
        >
          <dt className="text-xs font-medium text-ink-muted">待核實付款</dt>
          <dd className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-pending-ink tabular-nums">
            {stats.pending}
          </dd>
          <p className="mt-1 text-[11px] text-ink-muted">
            請核對 PayMe 備註編號
          </p>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <dt className="text-xs font-medium text-ink-muted">今日有效預約</dt>
          <dd className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-ink tabular-nums">
            {stats.today}
          </dd>
          <p className="mt-1 font-[family-name:var(--font-mono)] text-[11px] text-ink-muted tabular-nums">
            {todayHk}
          </p>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <dt className="text-xs font-medium text-ink-muted">已確認預約</dt>
          <dd className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-available-ink tabular-nums">
            {stats.confirmed}
          </dd>
          <p className="mt-1 text-[11px] text-ink-muted">最近 100 筆紀錄</p>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <dt className="text-xs font-medium text-ink-muted">已確認總收入</dt>
          <dd className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-ink tabular-nums">
            <span className="mr-1 text-sm font-semibold text-ink-muted">
              HK$
            </span>
            {stats.confirmedRevenue.toLocaleString("en-US")}
          </dd>
          <p className="mt-1 text-[11px] text-ink-muted">以已確認時數計算</p>
        </div>
      </dl>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col justify-between gap-3 rounded-lg border border-border bg-surface p-3.5 lg:flex-row lg:items-center">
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
                    ? "border-btn-neutral-bg bg-btn-neutral-bg text-btn-neutral-ink"
                    : "border-border bg-surface-subtle text-ink-secondary hover:border-ink hover:text-ink"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] tabular-nums ${
                    active
                      ? "bg-white/15 text-current"
                      : "bg-surface-recessed text-ink-muted"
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
            className="w-full rounded-md border border-border-strong bg-surface-subtle px-3.5 py-2 text-xs text-ink outline-none placeholder:text-ink-faint focus:border-accent focus:bg-surface"
          />
        </div>
      </div>

      {/* Booking List */}
      {filteredBookings.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface px-6 py-12 text-center text-sm text-ink-muted">
          {bookings.length === 0
            ? "暫時未有任何預約紀錄。"
            : "搵唔到符合條件嘅預約。"}
        </div>
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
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
                      <span className="font-[family-name:var(--font-mono)] text-sm font-semibold text-accent-ink tabular-nums">
                        {ref}
                      </span>
                      <StatusBadge status={booking.status} />
                      <span className="rounded bg-surface-recessed px-2 py-0.5 font-[family-name:var(--font-mono)] text-xs font-semibold text-ink tabular-nums">
                        HK${amount}
                      </span>
                    </div>

                    <p className="mt-2 text-sm font-bold text-ink tabular-nums">
                      {booking.booking_date}（{formatDateZh(booking.booking_date)}）
                    </p>
                    <p className="mt-0.5 font-[family-name:var(--font-mono)] text-xs text-ink-secondary tabular-nums">
                      {formatTimeRange(booking.start_time, booking.duration_hours)}{" "}
                      （{booking.duration_hours} 小時）
                    </p>
                  </div>

                  {/* Customer Contact Details */}
                  <div className="space-y-1 text-xs">
                    {booking.contact_name && (
                      <p className="text-sm font-semibold text-ink">
                        {booking.contact_name}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-ink-muted">
                      <a
                        href={`mailto:${booking.contact_email}`}
                        className="break-all transition hover:text-accent-ink"
                      >
                        {booking.contact_email}
                      </a>
                      {booking.contact_phone && (
                        <span className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)]">
                          <a
                            href={`tel:${booking.contact_phone.replace(/\s+/g, "")}`}
                            className="font-medium text-ink transition hover:text-accent-ink"
                          >
                            {booking.contact_phone}
                          </a>
                          {waHref && (
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded border border-available-border bg-available-soft px-1.5 py-0.5 font-sans text-[10px] font-semibold text-available-ink transition hover:opacity-85"
                            >
                              WhatsApp
                            </a>
                          )}
                        </span>
                      )}
                    </div>
                    {booking.notes && (
                      <p className="mt-1 rounded bg-surface-subtle px-2.5 py-1.5 text-[11px] leading-5 text-ink-secondary">
                        備註：{booking.notes}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="border-t border-border-subtle pt-3 lg:border-t-0 lg:pt-0">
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
