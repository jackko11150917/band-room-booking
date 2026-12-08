import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { BookingSection } from "@/components/BookingSection";
import { StudioGearSection } from "@/components/StudioGearSection";
import {
  HOURLY_PRICE_HKD,
  ROOM_NAME,
  STUDIO_ADDRESS,
  STUDIO_DISTRICT,
  STUDIO_MAPS_EMBED_URL,
  STUDIO_MAPS_URL,
} from "@/lib/booking";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar showSectionLinks />

      <main className="flex-1">
        {/* Compact Studio Header */}
        <section className="mx-auto w-full max-w-6xl px-4 pt-8 pb-2 sm:px-6 lg:px-8 lg:pt-10">
          <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 md:flex-row md:items-end">
            <div>
              <h1 className="text-3xl font-black tracking-tight text-ink sm:text-4xl">
                {STUDIO_DISTRICT}獨立樂隊排練室即時預約
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-ink-secondary">
                透明劃一收費，揀好日期、時數同開始時間即可預留房間，支援 24 小時及跨午夜時段。
              </p>
              <a
                href="#location"
                className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition hover:text-accent-ink"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-3.5 w-3.5 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>{STUDIO_ADDRESS}</span>
              </a>
            </div>

            <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
              <div>
                <dt className="text-ink-muted">劃一時租</dt>
                <dd className="mt-0.5 font-[family-name:var(--font-display)] text-lg font-bold text-ink tabular-nums">
                  HK${HOURLY_PRICE_HKD}
                  <span className="ml-0.5 text-xs font-normal text-ink-muted">
                    / 小時
                  </span>
                </dd>
              </div>
              <div className="h-8 w-px bg-border" aria-hidden="true" />
              <div>
                <dt className="text-ink-muted">開放時間</dt>
                <dd className="mt-0.5 font-[family-name:var(--font-display)] text-lg font-bold text-ink">
                  24 小時
                </dd>
              </div>
              <div className="h-8 w-px bg-border" aria-hidden="true" />
              <div>
                <dt className="text-ink-muted">付款方式</dt>
                <dd className="mt-0.5 text-sm font-bold text-ink">
                  PayMe 核實
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Interactive Booking Workbench */}
        <BookingSection />

        {/* Studio Photo & Gear List */}
        <StudioGearSection />

        {/* Location & Map */}
        <section
          id="location"
          className="border-t border-border bg-bg"
        >
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.35fr] lg:px-8">
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-ink">
                  排練室地點
                </h2>
                <p className="mt-2 text-sm leading-6 text-ink-secondary">
                  位於葵涌葵秀路瑞森工業大廈，24 小時大廈出入，方便樂隊隨時帶器材上落排練。
                </p>
              </div>

              <dl className="space-y-3 rounded-lg border border-border bg-surface-subtle p-4 text-sm">
                <div>
                  <dt className="text-xs text-ink-muted">詳細地址</dt>
                  <dd className="mt-1 font-semibold text-ink">
                    {STUDIO_ADDRESS}
                  </dd>
                </div>
                <div className="border-t border-border-subtle pt-3">
                  <dt className="text-xs text-ink-muted">開放時間</dt>
                  <dd className="mt-1 font-medium text-ink-secondary">
                    星期一至日 24 小時開放（需預先網上預約）
                  </dd>
                </div>
              </dl>

              <div className="pt-1">
                <a
                  href={STUDIO_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-accent-hover"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  打開 Google Maps 導航
                </a>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-border bg-surface-subtle">
              <iframe
                title={`${ROOM_NAME} 地點地圖`}
                src={STUDIO_MAPS_EMBED_URL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-64 w-full border-0 sm:h-72"
              />
            </div>
          </div>
        </section>

        {/* Concise Rules & Booking Guide */}
        <section
          id="rules"
          className="border-t border-border bg-surface"
        >
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
            <div>
              <h2 className="text-sm font-bold text-ink">即時留位與付款</h2>
              <p className="mt-2 text-sm leading-6 text-ink-secondary">
                提交預約後系統會即時鎖定時段並提供預約編號（TBR-xxxxxx）。經 PayMe 轉帳並於備註填寫編號，管理員核實後即會寄出確認電郵。
              </p>
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink">跨午夜及連續時段</h2>
              <p className="mt-2 text-sm leading-6 text-ink-secondary">
                全天候 00:00 至 23:00 均可起租，每次 1 至 6 小時。例如揀選 22:00 起 3 小時，會自動延伸至翌日 01:00，避免重疊。
              </p>
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink">查詢及取消</h2>
              <p className="mt-2 text-sm leading-6 text-ink-secondary">
                使用預約電郵登入 Google 帳戶，即可於「我的預約」查看核實進度或取消待核實申請。已確認預約如需改期，請以電郵或 WhatsApp 聯絡。
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        id="contact"
        className="border-t border-border bg-surface-recessed px-4 py-8 sm:px-6 lg:px-8"
      >
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 text-xs text-ink-secondary sm:flex-row sm:items-center">
          <div>
            <p className="font-[family-name:var(--font-display)] text-sm font-bold text-ink">
              {ROOM_NAME}
            </p>
            <p className="mt-1 text-ink-muted">{STUDIO_ADDRESS}</p>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-semibold">
            <a
              href={STUDIO_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-accent-ink"
            >
              Google Maps
            </a>
            <a
              href="mailto:hello@tinybandroom.hk"
              className="transition hover:text-accent-ink"
            >
              hello@tinybandroom.hk
            </a>
            <Link href="/my-bookings" className="transition hover:text-accent-ink">
              我的預約
            </Link>
            <Link href="/login" className="transition hover:text-accent-ink">
              帳戶登入
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
