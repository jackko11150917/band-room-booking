"use client";

import Link from "next/link";
import { formatDateZh, formatTimeRange } from "@/lib/booking";

export type ConfirmedSubmission = {
  bookingRef: string;
  date: string;
  slot: string;
  duration: number;
  amount: number;
  contactName: string;
  contactPhone: string;
  email: string;
};

type BookingConfirmationProps = {
  confirmed: ConfirmedSubmission;
  copiedRef: boolean;
  payMePaymentUrl: string | null;
  isSignedIn: boolean;
  onCopyRef: (refCode: string) => void;
  onReset: () => void;
};

export function BookingConfirmation({
  confirmed,
  copiedRef,
  payMePaymentUrl,
  isSignedIn,
  onCopyRef,
  onReset,
}: BookingConfirmationProps) {
  return (
    <div className="rounded-lg border border-[#D8DCD5] bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D8DCD5] pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-[#F59E0B]/40 bg-[#FFFBEB] px-2.5 py-1 text-xs font-semibold text-[#B45309]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
            已收到申請，待核實付款
          </span>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#141615]">
            請完成 PayMe 付款以確認留位
          </h2>
        </div>

        <div className="flex items-center gap-3 rounded-md border border-[#1D4ED8]/30 bg-[#EFF4FF] px-4 py-3">
          <div>
            <p className="text-[11px] font-medium text-[#1E3A8A]">
              預約編號（請填於付款備註）
            </p>
            <p className="mt-0.5 font-[family-name:var(--font-mono)] text-xl font-semibold text-[#1D4ED8] tabular-nums">
              {confirmed.bookingRef}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onCopyRef(confirmed.bookingRef)}
            className="rounded-md border border-[#1D4ED8]/30 bg-white px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] transition hover:bg-[#1D4ED8] hover:text-white"
          >
            {copiedRef ? "已複製" : "複製"}
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <dl className="grid gap-4 rounded-md border border-[#D8DCD5] bg-[#F8F9F7] p-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-[#5F6560]">日期</dt>
            <dd className="mt-1 font-semibold text-[#141615] tabular-nums">
              {confirmed.date}（{formatDateZh(confirmed.date)}）
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#5F6560]">排練時段</dt>
            <dd className="mt-1 font-[family-name:var(--font-mono)] font-semibold text-[#1D4ED8] tabular-nums">
              {formatTimeRange(confirmed.slot, confirmed.duration)}（
              {confirmed.duration} 小時）
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#5F6560]">聯絡人及電話</dt>
            <dd className="mt-1 font-semibold text-[#141615]">
              {confirmed.contactName}（{confirmed.contactPhone}）
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#5F6560]">通知電郵</dt>
            <dd className="mt-1 break-all font-semibold text-[#141615]">
              {confirmed.email}
            </dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-[#D8DCD5] pt-3 sm:col-span-2">
            <dt className="text-xs font-semibold text-[#4E534F]">應付總額</dt>
            <dd className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#141615] tabular-nums">
              HK${confirmed.amount}
            </dd>
          </div>
        </dl>

        <div className="flex flex-col justify-between gap-4 rounded-md border border-[#D8DCD5] bg-white p-5">
          <div className="space-y-2.5 text-sm text-[#4E534F]">
            <p className="font-bold text-[#141615]">付款步驟</p>
            <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-6">
              <li>
                打開下方 PayMe 連結，輸入應付金額 HK${confirmed.amount}。
              </li>
              <li>
                付款備註填寫{" "}
                <span className="font-[family-name:var(--font-mono)] font-semibold text-[#1D4ED8]">
                  {confirmed.bookingRef}
                </span>
                ，並保留截圖作核對。
              </li>
              <li>管理員核實收款後會寄出確認電郵。</li>
            </ol>
          </div>

          {payMePaymentUrl ? (
            <a
              href={payMePaymentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center rounded-md bg-[#1D4ED8] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1E40AF]"
            >
              打開 PayMe 付款（HK${confirmed.amount}）
            </a>
          ) : (
            <p className="rounded-md border border-[#C83E2B]/30 bg-[#FEF2F2] p-3 text-xs leading-5 text-[#991B1B]">
              PayMe 收款連結尚未設定，請暫勿轉帳。管理員會透過 WhatsApp
              或電郵聯絡你提供付款安排。
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#E9EBE6] pt-5">
        <button
          type="button"
          onClick={onReset}
          className="rounded-md border border-[#C6CBC2] bg-white px-4 py-2.5 text-xs font-semibold text-[#141615] transition hover:border-[#141615]"
        >
          預約另一個時段
        </button>
        {isSignedIn ? (
          <Link
            href="/my-bookings"
            className="rounded-md border border-[#1D4ED8]/30 bg-[#EFF4FF] px-4 py-2.5 text-xs font-semibold text-[#1D4ED8] transition hover:bg-[#1D4ED8] hover:text-white"
          >
            前往「我的預約」查看進度
          </Link>
        ) : (
          <Link
            href="/login"
            className="text-xs font-medium text-[#4E534F] underline underline-offset-4 transition hover:text-[#141615]"
          >
            登入 Google 帳戶可隨時追蹤預約狀態
          </Link>
        )}
      </div>
    </div>
  );
}
