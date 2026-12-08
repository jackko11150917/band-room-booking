"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function MyBookingCancelButton({ id }: { id: number }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleCancel() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/bookings/mine/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(result.error ?? "取消失敗，請稍後再試。");
      }
      setConfirming(false);
      router.refresh();
    } catch (cancelError) {
      setError(
        cancelError instanceof Error
          ? cancelError.message
          : "取消失敗，請稍後再試。",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      {confirming ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-booked-ink">
            確定取消此申請？
          </span>
          <button
            type="button"
            disabled={busy}
            onClick={handleCancel}
            className="rounded-md bg-booked px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-booked-hover disabled:opacity-50"
          >
            {busy ? "取消中..." : "確定取消"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setConfirming(false)}
            className="rounded-md border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-ink-secondary transition hover:border-ink hover:text-ink"
          >
            保留
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="rounded-md border border-booked-border bg-surface px-3.5 py-2 text-xs font-semibold text-booked-ink transition hover:bg-booked-soft"
        >
          取消待核實申請
        </button>
      )}
      {error && <p className="text-xs text-booked-ink">{error}</p>}
    </div>
  );
}
