"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

export function LoginStatus() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div
        aria-hidden="true"
        className="h-9 w-20 animate-pulse rounded-full bg-white/[0.06]"
      />
    );
  }

  if (!session) {
    return (
      <Link
        href="/login"
        className="rounded-full border border-white/15 px-3.5 py-2 text-xs font-bold tracking-[0.08em] text-[#cfcabe] transition hover:border-[#f4ba3b] hover:text-[#f4ba3b]"
      >
        登入
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/my-bookings"
        className="rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-2 text-xs font-bold tracking-[0.06em] text-[#f5f0e8] transition hover:border-[#f4ba3b]/70 hover:text-[#f4ba3b]"
      >
        我的預約
      </Link>
      {session.user.isAdmin && (
        <Link
          href="/admin"
          className="rounded-full border border-[#f4ba3b]/60 bg-[#f4ba3b]/10 px-3.5 py-2 text-xs font-bold tracking-[0.06em] text-[#f4ba3b] transition hover:bg-[#f4ba3b] hover:text-[#11110f]"
        >
          管理後台
        </Link>
      )}
      <button
        type="button"
        onClick={() => signOut({ callbackUrl: "/" })}
        className="rounded-full border border-white/10 px-3 py-2 text-xs font-medium text-[#aaa69c] transition hover:border-white/25 hover:text-[#f5f0e8]"
      >
        登出
      </button>
    </div>
  );
}
