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
        <div className="flex flex-wrap items-center gap-2 rounded-md border border-[#C83E2B]/35 bg-[#FEF2F2] px-3 py-2">
          <span className="text-xs font-semibold text-[#991B1B]">
            {confirmAction === "reject"
              ? "確定拒絕並釋出時段？"
              : "確定取消此已確認預約？"}
          </span>
          <button
            type="button"
            disabled={busy}
            onClick={() => update(confirmAction)}
            className="rounded-md bg-[#C83E2B] px-3 py-1 text-xs font-semibold text-white transition hover:bg-[#A63222] disabled:opacity-50"
          >
            {busy ? "處理中..." : "確定"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setConfirmAction(null)}
            className="rounded-md border border-[#C6CBC2] bg-white px-2.5 py-1 text-xs font-semibold text-[#4E534F] transition hover:text-[#141615]"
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
                className="rounded-md bg-[#15803D] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#166534] disabled:opacity-50"
              >
                {busy ? "處理中..." : "核實付款並確認"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmAction("reject")}
                className="rounded-md border border-[#C83E2B]/40 bg-white px-3.5 py-2 text-xs font-semibold text-[#C83E2B] transition hover:bg-[#FEF2F2] disabled:opacity-50"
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
              className="rounded-md border border-[#C6CBC2] bg-white px-3.5 py-2 text-xs font-semibold text-[#4E534F] transition hover:border-[#C83E2B] hover:text-[#C83E2B] disabled:opacity-50"
            >
              取消並釋出時段
            </button>
          )}
        </div>
      )}

      {message && (
        <p role="status" className="text-xs text-[#4E534F]">
          {message}
        </p>
      )}
    </div>
  );
}
