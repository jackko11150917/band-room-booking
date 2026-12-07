"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

export function LoginStatus() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div
        aria-hidden="true"
        className="h-8 w-16 animate-pulse rounded-md bg-[#E2E5DF]"
      />
    );
  }

  if (!session) {
    return (
      <Link
        href="/login"
        className="rounded-md border border-[#C6CBC2] bg-white px-3.5 py-2 text-xs font-semibold text-[#141615] transition hover:border-[#141615]"
      >
        登入
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/my-bookings"
        className="rounded-md border border-[#C6CBC2] bg-white px-3 py-2 text-xs font-semibold text-[#141615] transition hover:border-[#141615]"
      >
        我的預約
      </Link>
      {session.user.isAdmin && (
        <Link
          href="/admin"
          className="rounded-md border border-[#1D4ED8]/30 bg-[#EFF4FF] px-3 py-2 text-xs font-semibold text-[#1D4ED8] transition hover:bg-[#1D4ED8] hover:text-white"
        >
          管理後台
        </Link>
      )}
      <button
        type="button"
        onClick={() => signOut({ callbackUrl: "/" })}
        className="rounded-md px-2.5 py-2 text-xs font-medium text-[#5F6560] transition hover:bg-[#E9EBE6] hover:text-[#141615]"
      >
        登出
      </button>
    </div>
  );
}
