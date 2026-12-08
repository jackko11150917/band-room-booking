import Image from "next/image";
import { ROOM_NAME } from "@/lib/booking";

const GEAR_CATEGORIES = [
  {
    category: "鼓組（Drums）",
    items: [
      "Pearl 五件裝原聲套鼓（大鼓、軍鼓、3 個 Tom）",
      "Hi-Hat、Crash、Ride 銅鈸連鈸架",
      "單踩踏板及可調式鼓凳",
    ],
  },
  {
    category: "結他及 Bass 音箱（Amps）",
    items: [
      "Marshall 結他 Amp Head 配 4×12 音箱（× 2）",
      "Bass 獨立音箱（Combo / Stack）",
      "多支裝結他架、備用結他線及電源拖板",
    ],
  },
  {
    category: "PA 及人聲系統（PA & Vocals）",
    items: [
      "雙主擴聲 PA 喇叭連三腳架",
      "多聲道混音器（Mixer），支援手機／電腦播伴奏",
      "動圈人聲咪高峰 × 3 連咪架及 XLR 線",
    ],
  },
  {
    category: "空間及配套（Space）",
    items: [
      "鋪設吸音地毯及獨立冷氣、吊扇",
      "梳化休息區、長枱及摺椅（建議 3–6 人排練）",
      "免費 Wi-Fi、24 小時大廈出入",
    ],
  },
] as const;

export function StudioGearSection() {
  return (
    <section id="gear" className="border-t border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
              場地實景與器材清單
            </h2>
            <p className="mt-1.5 text-sm text-ink-secondary">
              全套排練器材已經接駁就緒，帶埋自己樂器同效果器就即刻可以開聲。
            </p>
          </div>
          <span className="text-xs font-medium text-ink-muted">
            建議人數：3–6 人樂隊
          </span>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_1fr]">
          {/* Studio Photo */}
          <figure className="overflow-hidden rounded-lg border border-border bg-surface-subtle">
            <div className="relative aspect-[4/3] w-full">
              <Image
                src="/images/studio-room.jpg"
                alt={`${ROOM_NAME} 排練室實景`}
                fill
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
            </div>
            <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3 text-xs text-ink-muted">
              <span>排練室實景拍攝（葵涌瑞森工業大廈）</span>
              <span>獨立空間 · 附梳化及休息長枱</span>
            </figcaption>
          </figure>

          {/* Structured Gear Spec List */}
          <div className="rounded-lg border border-border bg-surface-subtle">
            <div className="divide-y divide-border">
              {GEAR_CATEGORIES.map((group) => (
                <div key={group.category} className="p-4 sm:p-5">
                  <h3 className="text-xs font-bold text-ink">
                    {group.category}
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs leading-5 text-ink-secondary">
                    {group.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="border-t border-border px-4 py-3 text-[11px] leading-5 text-ink-muted sm:px-5">
              以上器材清單為參考配置，實際型號以現場為準；如需額外咪架或線材可於預約備註註明。
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
