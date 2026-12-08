"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import type { PayMeConfig } from "@/lib/booking";

type PayMePaymentBoxProps = {
  payMe: PayMeConfig;
  amount: number;
  bookingRef: string;
};

export function PayMePaymentBox({
  payMe,
  amount,
  bookingRef,
}: PayMePaymentBoxProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!payMe.paymentUrl) return;
    let active = true;
    QRCode.toDataURL(payMe.paymentUrl, {
      width: 176,
      margin: 1,
      color: {
        dark: "#141615",
        light: "#FFFFFF",
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl(null);
      });
    return () => {
      active = false;
    };
  }, [payMe.paymentUrl]);

  const hasPayMeMethod = Boolean(payMe.paymentUrl || payMe.phone);

  return (
    <div className="flex flex-col justify-between gap-4 rounded-md border border-border bg-surface p-5">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-bold text-ink">PayMe 付款步驟</p>
          {hasPayMeMethod && (
            <span className="rounded bg-accent-soft px-2 py-0.5 font-[family-name:var(--font-mono)] text-[11px] font-semibold text-accent-ink tabular-nums">
              HK${amount}
            </span>
          )}
        </div>

        <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-6 text-ink-secondary">
          <li>
            {payMe.paymentUrl
              ? "用手機掃描下方 PayMe QR Code，或直接按按鈕打開 PayMe App。"
              : "打開 PayMe App 並輸入下方收款電話進行轉帳。"}
          </li>
          <li>
            輸入應付金額{" "}
            <strong className="font-semibold text-ink">HK${amount}</strong>
            ，並於備註填寫{" "}
            <span className="font-[family-name:var(--font-mono)] font-semibold text-accent-ink">
              {bookingRef}
            </span>
            。
          </li>
          <li>完成轉帳後保留截圖，管理員核實後會寄出正式確認電郵。</li>
        </ol>

        {(payMe.accountName || payMe.phone) && (
          <div className="rounded-md border border-border-subtle bg-surface-subtle px-3.5 py-2.5 text-xs text-ink-secondary">
            {payMe.accountName && (
              <p>
                收款名稱：
                <strong className="font-semibold text-ink">
                  {payMe.accountName}
                </strong>
              </p>
            )}
            {payMe.phone && (
              <p className={payMe.accountName ? "mt-1" : ""}>
                PayMe 電話：
                <strong className="font-[family-name:var(--font-mono)] font-semibold text-ink tabular-nums">
                  {payMe.phone}
                </strong>
              </p>
            )}
          </div>
        )}
      </div>

      {payMe.paymentUrl ? (
        <div className="space-y-3">
          {qrDataUrl && (
            <div className="flex items-center gap-4 rounded-md border border-border bg-surface-subtle p-3">
              {/* Keep pure white quiet zone around QR code in both light & dark modes */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrDataUrl}
                alt="PayMe 收款 QR Code"
                width={104}
                height={104}
                className="h-[104px] w-[104px] shrink-0 rounded border border-border bg-white p-1.5"
              />
              <div className="space-y-1 text-xs leading-5 text-ink-secondary">
                <p className="font-semibold text-ink">電腦用戶可直接掃碼</p>
                <p>
                  打開手機 PayMe App 掃描左邊 QR Code，即會跳到收款頁面。
                </p>
              </div>
            </div>
          )}

          <a
            href={payMe.paymentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center rounded-md bg-accent px-5 py-3 text-sm font-bold text-white transition hover:bg-accent-hover"
          >
            打開 PayMe 付款（HK${amount}）
          </a>
        </div>
      ) : payMe.phone ? (
        <p className="rounded-md border border-accent-border bg-accent-soft px-3.5 py-2.5 text-xs leading-5 text-accent-ink-strong">
          請打開 PayMe App 搜尋電話{" "}
          <strong className="font-[family-name:var(--font-mono)]">
            {payMe.phone}
          </strong>{" "}
          轉帳 HK${amount}，備註填寫{" "}
          <strong className="font-[family-name:var(--font-mono)]">
            {bookingRef}
          </strong>
          。
        </p>
      ) : (
        <p className="rounded-md border border-booked-border bg-booked-soft p-3 text-xs leading-5 text-booked-ink">
          PayMe 收款連結尚未設定，請暫勿轉帳。管理員會透過 WhatsApp
          或電郵聯絡你提供付款安排。
        </p>
      )}
    </div>
  );
}
