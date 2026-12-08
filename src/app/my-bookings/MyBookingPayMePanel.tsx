"use client";

import { useState } from "react";
import type { PayMeConfig } from "@/lib/booking";
import { PayMePaymentBox } from "@/components/booking/PayMePaymentBox";

type MyBookingPayMePanelProps = {
  payMe: PayMeConfig;
  amount: number;
  bookingRef: string;
};

export function MyBookingPayMePanel({
  payMe,
  amount,
  bookingRef,
}: MyBookingPayMePanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const hasPayMe = Boolean(payMe.paymentUrl || payMe.phone);
  if (!hasPayMe) return null;

  async function handleCopyRef() {
    try {
      await navigator.clipboard.writeText(bookingRef);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {payMe.paymentUrl && (
          <a
            href={payMe.paymentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md bg-accent px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-accent-hover"
          >
            打開 PayMe 付款
          </a>
        )}
        <button
          type="button"
          onClick={() => setExpanded((open) => !open)}
          aria-expanded={expanded}
          className="rounded-md border border-accent-border bg-accent-soft px-3.5 py-2 text-xs font-semibold text-accent-ink transition hover:bg-accent hover:text-white"
        >
          {expanded ? "收起 QR Code" : "顯示 PayMe QR Code"}
        </button>
        <button
          type="button"
          onClick={handleCopyRef}
          className="rounded-md border border-border-strong bg-surface px-3 py-2 text-xs font-semibold text-ink-secondary transition hover:border-ink hover:text-ink"
        >
          {copied ? "已複製編號" : `複製 ${bookingRef}`}
        </button>
      </div>

      {expanded && (
        <PayMePaymentBox
          payMe={payMe}
          amount={amount}
          bookingRef={bookingRef}
        />
      )}
    </div>
  );
}
