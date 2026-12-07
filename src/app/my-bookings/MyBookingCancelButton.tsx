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
          <span className="text-xs font-medium text-[#991B1B]">
            確定取消此申請？
          </span>
          <button
            type="button"
            disabled={busy}
            onClick={handleCancel}
            className="rounded-md bg-[#C83E2B] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#A63222] disabled:opacity-50"
          >
            {busy ? "取消中..." : "確定取消"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setConfirming(false)}
            className="rounded-md border border-[#C6CBC2] bg-white px-3 py-1.5 text-xs font-semibold text-[#4E534F] transition hover:border-[#141615] hover:text-[#141615]"
          >
            保留
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="rounded-md border border-[#C83E2B]/40 bg-white px-3.5 py-2 text-xs font-semibold text-[#C83E2B] transition hover:bg-[#FEF2F2]"
        >
          取消待核實申請
        </button>
      )}
      {error && <p className="text-xs text-[#C83E2B]">{error}</p>}
    </div>
  );
}
