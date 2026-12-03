import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { BookingSection } from "@/components/BookingSection";
import { HOURLY_PRICE_HKD, ROOM_NAME } from "@/lib/booking";

const bookingSteps = [
  {
    step: "01",
    title: "即時查位揀時段",
    description:
      "選擇日期同 1–4 小時排練長度，時間表即時顯示每個鐘嘅空檔，一按鎖定連續時段。",
  },
  {
    step: "02",
    title: "PayMe 過數填編號",
    description:
      "提交後即時獲得專屬預約編號（TBR-xxxxxx），經 PayMe 付款並於備註填寫編號。",
  },
  {
    step: "03",
    title: "核實收款電郵確認",
    description:
      "管理員核實付款後會寄出確認電郵；登入 Google 帳戶亦可隨時喺「我的預約」追蹤進度。",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar showSectionLinks />

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto grid max-w-7xl items-end gap-10 px-5 pb-16 pt-12 lg:grid-cols-[1.15fr_0.85fr] lg:px-10 lg:pb-24 lg:pt-20">
          <div>
            <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#f4ba3b]/30 bg-[#f4ba3b]/10 px-3.5 py-1.5 text-xs font-bold tracking-[0.16em] text-[#f4ba3b]">
              <span className="h-2 w-2 rounded-full bg-[#f4ba3b]" />
              香港獨立樂隊排練空間 · 24 小時全天候開放
            </div>

            <h1 className="max-w-3xl text-5xl font-black leading-[1.02] tracking-[-0.04em] sm:text-7xl lg:text-8xl">
              大聲啲。
              <br />
              <span className="text-[#f4ba3b]">認真玩。</span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-7 text-[#bab5ab] sm:text-lg">
              一間專為樂隊而設嘅獨立排練房。透明劃一收費每小時{" "}
              <strong className="text-[#f5f0e8]">HK${HOURLY_PRICE_HKD}</strong>
              ，即時網上查位，揀好時間就開聲。
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <a
                href="#book"
                className="inline-flex items-center gap-3 rounded-full bg-[#f4ba3b] px-7 py-4 text-sm font-black text-[#11110f] shadow-[0_10px_30px_rgba(244,186,59,0.28)] transition hover:bg-[#f7c85c]"
              >
                立即查看可用時段
                <span aria-hidden="true" className="text-lg leading-none">
                  →
                </span>
              </a>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-6 py-4 text-sm font-bold text-[#f5f0e8] transition hover:border-[#f4ba3b]/60 hover:text-[#f4ba3b]"
              >
                了解預約流程
              </a>
            </div>
          </div>

          {/* Studio Snapshot Card */}
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#24241d] via-[#1c1c17] to-[#151511] p-7 shadow-[0_24px_70px_rgba(0,0,0,0.45)] sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-14 -top-16 h-64 w-64 rounded-full border-[36px] border-[#e56a45]/20"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -left-12 h-48 w-48 rounded-full bg-[#f4ba3b]/10 blur-3xl"
            />

            <div className="relative space-y-6">
              <div className="flex items-center justify-between">
                <span className="font-[family-name:var(--font-mono)] text-xs font-bold tracking-[0.18em] text-[#aaa69c]">
                  STUDIO SPECS
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#9db7a5]/35 bg-[#9db7a5]/10 px-3 py-1 text-[11px] font-bold text-[#c9e2d1]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#9db7a5]" />
                  開放預約中
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="rounded-2xl border border-white/10 bg-[#141410]/90 p-4">
                  <p className="text-[11px] font-bold text-[#8f8b81]">
                    劃一時租
                  </p>
                  <p className="mt-1.5 font-[family-name:var(--font-display)] text-3xl font-black text-[#f4ba3b]">
                    ${HOURLY_PRICE_HKD}
                    <span className="ml-1 text-xs font-bold text-[#aaa69c]">
                      / hr
                    </span>
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#141410]/90 p-4">
                  <p className="text-[11px] font-bold text-[#8f8b81]">
                    營業時間
                  </p>
                  <p className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-black text-[#f5f0e8]">
                    24/7{" "}
                    <span className="text-xs font-bold text-[#aaa69c]">
                      全天候
                    </span>
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#141410]/90 p-4">
                  <p className="text-[11px] font-bold text-[#8f8b81]">
                    每次預約
                  </p>
                  <p className="mt-1.5 text-lg font-black text-[#f5f0e8]">
                    1 – 4 小時
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#141410]/90 p-4">
                  <p className="text-[11px] font-bold text-[#8f8b81]">
                    付款方式
                  </p>
                  <p className="mt-1.5 text-lg font-black text-[#f5f0e8]">
                    PayMe 核實
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-5 text-xs text-[#bab5ab]">
                <span>一間房 · 一隊人 · 一場好 show</span>
                <span className="font-[family-name:var(--font-mono)] text-[#f4ba3b]">
                  HKD
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-y border-white/[0.08] bg-[#151512]/70"
        >
          <div className="mx-auto max-w-7xl px-5 py-16 lg:px-10">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold tracking-[0.26em] text-[#f4ba3b]">
                  BOOKING FLOW
                </p>
                <h2 className="mt-2 text-2xl font-black sm:text-3xl">
                  三步完成預約，唔使來回等回覆
                </h2>
              </div>
              <p className="text-xs text-[#8f8b81]">
                24 小時全天候開放 · 00:00 – 23:00 隨時開聲，支援跨午夜預約
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {bookingSteps.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-white/[0.08] bg-[#1b1b17] p-6 transition hover:border-white/15"
                >
                  <span className="font-[family-name:var(--font-mono)] text-xs font-bold tracking-[0.18em] text-[#f4ba3b]">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-3 text-lg font-black text-[#f5f0e8]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#aaa69c]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Booking Section */}
        <BookingSection />
      </main>

      {/* Footer */}
      <footer
        id="contact"
        className="border-t border-white/10 bg-[#0e0e0c] px-5 py-10 lg:px-10"
      >
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 text-xs text-[#aaa69c] md:flex-row md:items-center">
          <div>
            <p className="font-[family-name:var(--font-display)] text-sm font-black tracking-[0.18em] text-[#f5f0e8]">
              {ROOM_NAME.toUpperCase()} / 香港
            </p>
            <p className="mt-1.5 text-[#8f8b81]">
              24 小時全天候開放 · 獨立樂隊排練空間
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 font-bold">
            <a
              href="mailto:hello@tinybandroom.hk"
              className="transition hover:text-[#f4ba3b]"
            >
              hello@tinybandroom.hk
            </a>
            <Link href="/my-bookings" className="transition hover:text-[#f4ba3b]">
              我的預約
            </Link>
            <Link href="/login" className="transition hover:text-[#f4ba3b]">
              帳戶登入
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
