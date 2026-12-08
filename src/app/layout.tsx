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
  title: "Tiny Band Room — 葵涌樂隊排練室即時預約",
  description:
    "葵涌瑞森工業大廈獨立樂隊排練室。每小時 HK$180，24 小時開放，即時查看空檔並線上預約。",
};

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('tbr-theme');var d=s==='dark'||(!s&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-HK"
      suppressHydrationWarning
      className={`${notoSansTc.variable} ${spaceGrotesk.variable} ${ibmPlexMono.variable} h-full scroll-smooth antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-bg text-ink">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
