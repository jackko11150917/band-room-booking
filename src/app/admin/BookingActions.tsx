"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { isPendingStatus } from "@/lib/booking";

export function BookingActions({
  id,
  status,
}: {
  id: number;
  status: string;
}) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"reject" | "cancel" | null>(
    null,
  );
  const router = useRouter();

  const isPending = isPendingStatus(status);
  const isConfirmed = status === "CONFIRMED";

  if (!isPending && !isConfirmed) {
    return null;
  }

  async function update(action: "confirm" | "reject" | "cancel") {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const result = (await response.json()) as {
        error?: string;
        emailWarning?: string;
      };
      if (!response.ok) throw new Error(result.error ?? "更新失敗。");
      const fallback =
        action === "confirm"
          ? "已確認並通知客人。"
          : action === "reject"
            ? "已拒絕並通知客人。"
            : "已取消預約並釋出時段。";
      setMessage(result.emailWarning ?? fallback);
      setConfirmAction(null);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "更新失敗。");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      {confirmAction ? (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#e56a45]/35 bg-[#e56a45]/10 px-3 py-2">
          <span className="text-xs font-bold text-[#f2b09a]">
            {confirmAction === "reject"
              ? "確定拒絕並釋出時段？"
              : "確定取消此已確認預約？"}
          </span>
          <button
            type="button"
            disabled={busy}
            onClick={() => update(confirmAction)}
            className="rounded-full bg-[#e56a45] px-3.5 py-1.5 text-xs font-bold text-[#11110f] transition hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "處理中..." : "確定"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setConfirmAction(null)}
            className="rounded-full border border-white/15 px-3 py-1.5 text-xs font-bold text-[#cfcabe] transition hover:text-[#f5f0e8]"
          >
            返回
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          {isPending && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => update("confirm")}
                className="rounded-full bg-[#9db7a5] px-4 py-2 text-xs font-black text-[#11110f] transition hover:bg-[#b1cab9] disabled:opacity-50"
              >
                {busy ? "處理中..." : "核實付款並確認"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmAction("reject")}
                className="rounded-full border border-[#e56a45]/50 px-4 py-2 text-xs font-bold text-[#e56a45] transition hover:bg-[#e56a45]/10 disabled:opacity-50"
              >
                拒絕
              </button>
            </>
          )}
          {isConfirmed && (
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmAction("cancel")}
              className="rounded-full border border-white/15 px-4 py-2 text-xs font-bold text-[#aaa69c] transition hover:border-[#e56a45]/60 hover:text-[#e56a45] disabled:opacity-50"
            >
              取消預約並釋出時段
            </button>
          )}
        </div>
      )}

      {message && (
        <p role="status" className="text-xs text-[#cfcabe]">
          {message}
        </p>
      )}
    </div>
  );
}
