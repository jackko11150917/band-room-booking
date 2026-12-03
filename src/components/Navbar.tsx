import Link from "next/link";
import { LoginStatus } from "./LoginStatus";

export function Navbar({ showSectionLinks = true }: { showSectionLinks?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#11110f]/80 backdrop-blur-md">
      <nav
        aria-label="主導覽列"
        className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-10"
      >
        <Link
          href="/"
          className="group flex items-center gap-3 text-sm font-black tracking-[0.18em] text-[#f5f0e8]"
        >
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#f4ba3b] text-[#11110f] shadow-[0_0_20px_rgba(244,186,59,0.28)] transition group-hover:scale-105">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <path d="M4 14v-4" />
              <path d="M8 18V6" />
              <path d="M12 20V4" />
              <path d="M16 17V7" />
              <path d="M20 14v-4" />
            </svg>
          </span>
          <span className="font-[family-name:var(--font-display)]">
            TINY BAND ROOM
          </span>
        </Link>

        {showSectionLinks && (
          <div className="hidden items-center gap-8 text-xs font-bold tracking-[0.12em] text-[#aaa69c] md:flex">
            <a href="#how-it-works" className="transition hover:text-[#f5f0e8]">
              預約流程
            </a>
            <a href="#book" className="transition hover:text-[#f5f0e8]">
              即時時間表
            </a>
            <a href="#contact" className="transition hover:text-[#f5f0e8]">
              聯絡我們
            </a>
          </div>
        )}

        <div className="flex items-center gap-2">
          <LoginStatus />
          {showSectionLinks ? (
            <a
              href="#book"
              className="hidden rounded-full bg-[#f4ba3b] px-4 py-2 text-xs font-black tracking-[0.06em] text-[#11110f] transition hover:bg-[#f7c85c] sm:inline-flex"
            >
              預約房間
            </a>
          ) : (
            <Link
              href="/#book"
              className="hidden rounded-full bg-[#f4ba3b] px-4 py-2 text-xs font-black tracking-[0.06em] text-[#11110f] transition hover:bg-[#f7c85c] sm:inline-flex"
            >
              立即預約
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
