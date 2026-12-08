import Link from "next/link";
import { LoginStatus } from "./LoginStatus";
import { ThemeToggle } from "./ThemeToggle";
import { ROOM_NAME } from "@/lib/booking";

export function Navbar({ showSectionLinks = true }: { showSectionLinks?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-nav-bg backdrop-blur-sm">
      <nav
        aria-label="主導覽列"
        className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8"
      >
        <Link href="/" className="group flex items-center gap-2.5 text-ink">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-btn-neutral-bg text-btn-neutral-ink transition group-hover:bg-accent group-hover:text-white">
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
          <span className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight">
            {ROOM_NAME}
          </span>
        </Link>

        {showSectionLinks && (
          <div className="hidden items-center gap-6 text-sm font-medium text-ink-secondary md:flex">
            <a href="#book" className="transition hover:text-ink">
              預約時間表
            </a>
            <a href="#rules" className="transition hover:text-ink">
              收費與須知
            </a>
            <a href="#contact" className="transition hover:text-ink">
              聯絡我們
            </a>
          </div>
        )}

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LoginStatus />
          {!showSectionLinks && (
            <Link
              href="/#book"
              className="hidden rounded-md bg-accent px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-accent-hover sm:inline-flex"
            >
              預約房間
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
