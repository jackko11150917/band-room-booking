"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function BookingActions({ id }: { id: number }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function update(action: "confirm" | "reject") {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const result = await response.json() as { error?: string; emailWarning?: string };
      if (!response.ok) throw new Error(result.error ?? "更新失敗。");
      setMessage(result.emailWarning ?? (action === "confirm" ? "已確認並通知客人。" : "已拒絕並通知客人。"));
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "更新失敗。");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button disabled={busy} onClick={() => update("confirm")} className="rounded-full bg-[#9db7a5] px-4 py-2 text-xs font-bold text-[#11110f] disabled:opacity-50">{busy ? "處理中..." : "核實付款並確認"}</button>
        <button disabled={busy} onClick={() => update("reject")} className="rounded-full border border-[#e56a45]/50 px-4 py-2 text-xs font-bold text-[#e56a45] disabled:opacity-50">拒絕</button>
      </div>
      {message && <p role="status" className="mt-2 text-xs text-[#aaa69c]">{message}</p>}
    </div>
  );
}
