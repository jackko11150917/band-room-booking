import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { LoginButton } from "./LoginButton";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar showSectionLinks={false} />
      <main className="grid flex-1 place-items-center px-5 py-16">
        <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-[#1b1b17] p-8 shadow-[0_24px_70px_rgba(0,0,0,0.45)] sm:p-10">
          <p className="text-xs font-bold tracking-[0.25em] text-[#f4ba3b]">
            TINY BAND ROOM
          </p>
          <h1 className="mt-3 text-3xl font-black tracking-tight">登入帳戶</h1>
          <p className="mt-3 text-sm leading-6 text-[#aaa69c]">
            使用 Google 登入後，你可以喺「我的預約」隨時查看預約審核進度、自動填入聯絡資料；獲授權嘅管理員會自動開通後台權限。
          </p>

          <div className="mt-8">
            <LoginButton callbackUrl="/my-bookings" />
          </div>

          <Link
            href="/"
            className="mt-6 block text-center text-xs font-bold text-[#aaa69c] underline underline-offset-4 transition hover:text-[#f5f0e8]"
          >
            返回預約頁面
          </Link>
        </div>
      </main>
    </div>
  );
}
