"use client";

import Link from "next/link";
import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { LoginStatus } from "./LoginStatus";
import { ThemeToggle } from "./ThemeToggle";
import { ROOM_NAME } from "@/lib/booking";

export function Navbar({ showSectionLinks = true }: { showSectionLinks?: boolean }) {
  const { data: session, status } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-nav-bg backdrop-blur-sm">
      <nav
        aria-label="主導覽列"
        className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="group flex shrink-0 items-center gap-2.5 text-ink"
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-btn-neutral-bg text-btn-neutral-ink transition group-hover:bg-accent group-hover:text-white">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            >
              <path d="M4 14v-4" />
              <path d="M8 18V6" />
              <path d="M12 20V4" />
              <path d="M16 17V7" />
              <path d="M20 14v-4" />
            </svg>
          </span>
          <span className="whitespace-nowrap font-[family-name:var(--font-display)] text-base font-bold tracking-tight">
            {ROOM_NAME}
          </span>
        </Link>

        {showSectionLinks && (
          <div className="hidden items-center gap-6 text-sm font-medium text-ink-secondary md:flex">
            <a href="#book" className="whitespace-nowrap transition hover:text-ink">
              預約時間表
            </a>
            <a href="#gear" className="whitespace-nowrap transition hover:text-ink">
              場地與器材
            </a>
            <a href="#location" className="whitespace-nowrap transition hover:text-ink">
              地點與地圖
            </a>
            <a href="#rules" className="whitespace-nowrap transition hover:text-ink">
              預約須知
            </a>
          </div>
        )}

        {/* Desktop controls */}
        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          <LoginStatus />
          {!showSectionLinks && (
            <Link
              href="/#book"
              className="whitespace-nowrap rounded-md bg-accent px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-accent-hover"
            >
              預約房間
            </Link>
          )}
        </div>

        {/* Mobile controls: always single-row, never wraps */}
        <div className="flex shrink-0 items-center gap-2 md:hidden">
          <ThemeToggle />
          {status === "loading" ? (
            <div
              aria-hidden="true"
              className="h-9 w-14 animate-pulse rounded-md bg-surface-recessed"
            />
          ) : !session ? (
            <Link
              href="/login"
              className="inline-flex h-9 items-center whitespace-nowrap rounded-md border border-border-strong bg-surface px-3.5 text-xs font-semibold text-ink transition hover:border-ink"
            >
              登入
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={menuOpen ? "關閉選單" : "打開選單"}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md border border-border-strong bg-surface px-3 text-xs font-semibold text-ink transition hover:border-ink"
            >
              {menuOpen ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </svg>
              )}
              <span>{menuOpen ? "關閉" : "選單"}</span>
            </button>
          )}
        </div>
      </nav>

      {/* Mobile Dropdown Panel (signed-in navigation) */}
      {menuOpen && session && (
        <div
          id="mobile-nav-menu"
          className="border-t border-border bg-surface px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-2">
            <Link
              href="/#book"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between rounded-md bg-accent px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-hover"
            >
              <span>預約時間表</span>
            </Link>
            <Link
              href="/#gear"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between rounded-md border border-border bg-surface-subtle px-3.5 py-2.5 text-sm font-semibold text-ink transition hover:border-ink"
            >
              <span>場地與器材</span>
            </Link>
            <Link
              href="/my-bookings"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between rounded-md border border-border bg-surface-subtle px-3.5 py-2.5 text-sm font-semibold text-ink transition hover:border-ink"
            >
              <span>我的預約</span>
            </Link>
            {session.user.isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between rounded-md border border-accent-border bg-accent-soft px-3.5 py-2.5 text-sm font-semibold text-accent-ink transition hover:bg-accent hover:text-white"
              >
                <span>管理後台</span>
              </Link>
            )}
            <div className="mt-1 flex items-center justify-between border-t border-border-subtle pt-2.5">
              <span className="truncate pr-3 text-xs text-ink-muted">
                {session.user.email}
              </span>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  signOut({ callbackUrl: "/" });
                }}
                className="shrink-0 whitespace-nowrap rounded-md border border-border px-3 py-1.5 text-xs font-semibold text-ink-secondary transition hover:border-booked hover:text-booked-ink"
              >
                登出
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
