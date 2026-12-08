"use client";

import Link from "next/link";
import {
  formatDateZh,
  formatTimeRange,
  type PayMeConfig,
  STUDIO_ADDRESS,
  STUDIO_MAPS_URL,
} from "@/lib/booking";
import { PayMePaymentBox } from "./PayMePaymentBox";

export type ConfirmedSubmission = {
  bookingRef: string;
  date: string;
  slot: string;
  duration: number;
  amount: number;
  contactName: string;
  contactPhone: string;
  email: string;
  emailSent: boolean;
  emailWarning?: string;
};

type BookingConfirmationProps = {
  confirmed: ConfirmedSubmission;
  copiedRef: boolean;
  payMe: PayMeConfig;
  isSignedIn: boolean;
  onCopyRef: (refCode: string) => void;
  onReset: () => void;
};

export function BookingConfirmation({
  confirmed,
  copiedRef,
  payMe,
  isSignedIn,
  onCopyRef,
  onReset,
}: BookingConfirmationProps) {
  return (
    <div className="rounded-lg border border-border bg-surface p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-pending-border bg-pending-soft px-2.5 py-1 text-xs font-semibold text-pending-ink">
            <span className="h-1.5 w-1.5 rounded-full bg-pending" />
            已收到申請，待核實付款
          </span>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink">
            請完成 PayMe 付款以確認留位
          </h2>
          {confirmed.emailSent ? (
            <p className="mt-1.5 text-xs font-medium text-available-ink">
              已寄出預約申請確認電郵至 {confirmed.email}
            </p>
          ) : confirmed.emailWarning ? (
            <p className="mt-1.5 text-xs text-ink-muted">
              {confirmed.emailWarning}
            </p>
          ) : null}
        </div>

        <div className="flex items-center gap-3 rounded-md border border-accent-border bg-accent-soft px-4 py-3">
          <div>
            <p className="text-[11px] font-medium text-accent-ink-strong">
              預約編號（請填於付款備註）
            </p>
            <p className="mt-0.5 font-[family-name:var(--font-mono)] text-xl font-semibold text-accent-ink tabular-nums">
              {confirmed.bookingRef}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onCopyRef(confirmed.bookingRef)}
            className="rounded-md border border-accent-border bg-surface px-3 py-1.5 text-xs font-semibold text-accent-ink transition hover:bg-accent hover:text-white"
          >
            {copiedRef ? "已複製" : "複製"}
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <dl className="grid gap-4 rounded-md border border-border bg-surface-subtle p-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-ink-muted">日期</dt>
            <dd className="mt-1 font-semibold text-ink tabular-nums">
              {confirmed.date}（{formatDateZh(confirmed.date)}）
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">排練時段</dt>
            <dd className="mt-1 font-[family-name:var(--font-mono)] font-semibold text-accent-ink tabular-nums">
              {formatTimeRange(confirmed.slot, confirmed.duration)}（
              {confirmed.duration} 小時）
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">聯絡人及電話</dt>
            <dd className="mt-1 font-semibold text-ink">
              {confirmed.contactName}（{confirmed.contactPhone}）
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">通知電郵</dt>
            <dd className="mt-1 break-all font-semibold text-ink">
              {confirmed.email}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs text-ink-muted">排練室地址</dt>
            <dd className="mt-1 font-medium text-ink">
              <a
                href={STUDIO_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-border-strong underline-offset-4 transition hover:text-accent-ink"
              >
                {STUDIO_ADDRESS}
              </a>
            </dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-border pt-3 sm:col-span-2">
            <dt className="text-xs font-semibold text-ink-secondary">應付總額</dt>
            <dd className="font-[family-name:var(--font-display)] text-2xl font-bold text-ink tabular-nums">
              HK${confirmed.amount}
            </dd>
          </div>
        </dl>

        <PayMePaymentBox
          payMe={payMe}
          amount={confirmed.amount}
          bookingRef={confirmed.bookingRef}
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border-subtle pt-5">
        <button
          type="button"
          onClick={onReset}
          className="rounded-md border border-border-strong bg-surface px-4 py-2.5 text-xs font-semibold text-ink transition hover:border-ink"
        >
          預約另一個時段
        </button>
        {isSignedIn ? (
          <Link
            href="/my-bookings"
            className="rounded-md border border-accent-border bg-accent-soft px-4 py-2.5 text-xs font-semibold text-accent-ink transition hover:bg-accent hover:text-white"
          >
            前往「我的預約」查看進度
          </Link>
        ) : (
          <Link
            href="/login"
            className="text-xs font-medium text-ink-secondary underline underline-offset-4 transition hover:text-ink"
          >
            登入 Google 帳戶可隨時追蹤預約狀態
          </Link>
        )}
      </div>
    </div>
  );
}
