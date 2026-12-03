import type { Metadata } from "next";
import { JetBrains_Mono, Noto_Sans_TC, Outfit } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const notoSansTc = Noto_Sans_TC({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  variable: "--font-noto-tc",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-outfit",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tiny Band Room — 香港樂隊排練室即時預約",
  description:
    "專為樂隊而設嘅獨立排練空間。每小時 HK$180，每日 10:00–02:00 開放，即時查看空檔並線上預約。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-HK"
      className={`${notoSansTc.variable} ${outfit.variable} ${jetbrainsMono.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#11110f] text-[#f5f0e8]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
