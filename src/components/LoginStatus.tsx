"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

export function LoginStatus() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div
        aria-hidden="true"
        className="h-8 w-16 animate-pulse rounded-md bg-surface-recessed"
      />
    );
  }

  if (!session) {
    return (
      <Link
        href="/login"
        className="rounded-md border border-border-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-ink"
      >
        登入
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/my-bookings"
        className="rounded-md border border-border-strong bg-surface px-3 py-2 text-xs font-semibold text-ink transition hover:border-ink"
      >
        我的預約
      </Link>
      {session.user.isAdmin && (
        <Link
          href="/admin"
          className="rounded-md border border-accent-border bg-accent-soft px-3 py-2 text-xs font-semibold text-accent-ink transition hover:bg-accent hover:text-white"
        >
          管理後台
        </Link>
      )}
      <button
        type="button"
        onClick={() => signOut({ callbackUrl: "/" })}
        className="rounded-md px-2.5 py-2 text-xs font-medium text-ink-muted transition hover:bg-surface-recessed hover:text-ink"
      >
        登出
      </button>
    </div>
  );
}
