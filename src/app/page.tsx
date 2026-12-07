import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { BookingSection } from "@/components/BookingSection";
import { HOURLY_PRICE_HKD, ROOM_NAME } from "@/lib/booking";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar showSectionLinks />

      <main className="flex-1">
        {/* Compact Studio Header */}
        <section className="mx-auto w-full max-w-6xl px-4 pt-8 pb-2 sm:px-6 lg:px-8 lg:pt-10">
          <div className="flex flex-col justify-between gap-4 border-b border-[#D8DCD5] pb-6 md:flex-row md:items-end">
            <div>
              <h1 className="text-3xl font-black tracking-tight text-[#141615] sm:text-4xl">
                獨立樂隊排練室即時預約
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#4E534F]">
                透明劃一收費，揀好日期、時數同開始時間即可預留房間，支援 24 小時及跨午夜時段。
              </p>
            </div>

            <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
              <div>
                <dt className="text-[#6F7570]">劃一時租</dt>
                <dd className="mt-0.5 font-[family-name:var(--font-display)] text-lg font-bold text-[#141615] tabular-nums">
                  HK${HOURLY_PRICE_HKD}
                  <span className="ml-0.5 text-xs font-normal text-[#6F7570]">
                    / 小時
                  </span>
                </dd>
              </div>
              <div className="h-8 w-px bg-[#D8DCD5]" aria-hidden="true" />
              <div>
                <dt className="text-[#6F7570]">開放時間</dt>
                <dd className="mt-0.5 font-[family-name:var(--font-display)] text-lg font-bold text-[#141615]">
                  24 小時
                </dd>
              </div>
              <div className="h-8 w-px bg-[#D8DCD5]" aria-hidden="true" />
              <div>
                <dt className="text-[#6F7570]">付款方式</dt>
                <dd className="mt-0.5 text-sm font-bold text-[#141615]">
                  PayMe 核實
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Interactive Booking Workbench */}
        <BookingSection />

        {/* Concise Rules & Booking Guide */}
        <section
          id="rules"
          className="border-t border-[#D8DCD5] bg-white"
        >
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
            <div>
              <h2 className="text-sm font-bold text-[#141615]">即時留位與付款</h2>
              <p className="mt-2 text-sm leading-6 text-[#4E534F]">
                提交預約後系統會即時鎖定時段並提供預約編號（TBR-xxxxxx）。經 PayMe 轉帳並於備註填寫編號，管理員核實後即會寄出確認電郵。
              </p>
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#141615]">跨午夜及連續時段</h2>
              <p className="mt-2 text-sm leading-6 text-[#4E534F]">
                全天候 00:00 至 23:00 均可起租，每次 1 至 6 小時。例如揀選 22:00 起 3 小時，會自動延伸至翌日 01:00，避免重疊。
              </p>
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#141615]">查詢及取消</h2>
              <p className="mt-2 text-sm leading-6 text-[#4E534F]">
                使用預約電郵登入 Google 帳戶，即可於「我的預約」查看核實進度或取消待核實申請。已確認預約如需改期，請以電郵或 WhatsApp 聯絡。
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        id="contact"
        className="border-t border-[#D8DCD5] bg-[#E9EBE6] px-4 py-8 sm:px-6 lg:px-8"
      >
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 text-xs text-[#4E534F] sm:flex-row sm:items-center">
          <div>
            <p className="font-[family-name:var(--font-display)] text-sm font-bold text-[#141615]">
              {ROOM_NAME}
            </p>
            <p className="mt-1 text-[#5F6560]">
              香港獨立樂隊排練室，24 小時全天候開放
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-semibold">
            <a
              href="mailto:hello@tinybandroom.hk"
              className="transition hover:text-[#1D4ED8]"
            >
              hello@tinybandroom.hk
            </a>
            <Link href="/my-bookings" className="transition hover:text-[#1D4ED8]">
              我的預約
            </Link>
            <Link href="/login" className="transition hover:text-[#1D4ED8]">
              帳戶登入
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
