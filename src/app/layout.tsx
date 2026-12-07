import type { Metadata } from "next";
import { IBM_Plex_Mono, Noto_Sans_TC, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const notoSansTc = Noto_Sans_TC({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  variable: "--font-noto-tc",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tiny Band Room — 香港樂隊排練室即時預約",
  description:
    "香港獨立樂隊排練室。每小時 HK$180，24 小時開放，即時查看空檔並線上預約。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-HK"
      className={`${notoSansTc.variable} ${spaceGrotesk.variable} ${ibmPlexMono.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F2F3F0] text-[#141615]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
