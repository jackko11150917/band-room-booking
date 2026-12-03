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
          <span className="text-xs text-[#f2b09a]">確定取消此申請？</span>
          <button
            type="button"
            disabled={busy}
            onClick={handleCancel}
            className="rounded-full bg-[#e56a45] px-3.5 py-1.5 text-xs font-bold text-[#11110f] transition hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "取消中..." : "確定取消"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setConfirming(false)}
            className="rounded-full border border-white/15 px-3 py-1.5 text-xs font-bold text-[#aaa69c] transition hover:text-[#f5f0e8]"
          >
            保留
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="rounded-full border border-[#e56a45]/40 px-4 py-2 text-xs font-bold text-[#e56a45] transition hover:bg-[#e56a45]/10"
        >
          取消待核實申請
        </button>
      )}
      {error && <p className="text-xs text-[#e56a45]">{error}</p>}
    </div>
  );
}
