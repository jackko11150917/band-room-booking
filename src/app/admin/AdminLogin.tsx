import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { LoginButton } from "@/app/login/LoginButton";

export function AdminLogin() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar showSectionLinks={false} />
      <main className="grid flex-1 place-items-center px-5 py-16">
        <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-[#1b1b17] p-8 shadow-[0_24px_70px_rgba(0,0,0,0.45)] sm:p-10">
          <p className="text-xs font-bold tracking-[0.25em] text-[#f4ba3b]">
            TINY BAND ROOM / 後台
          </p>
          <h1 className="mt-3 text-3xl font-black">管理員登入</h1>
          <p className="mt-3 text-sm leading-6 text-[#aaa69c]">
            請使用已授權嘅 Google 管理員帳戶登入，即可核對 PayMe 付款並管理所有預約。
          </p>
          <div className="mt-8">
            <LoginButton callbackUrl="/admin" />
          </div>
          <Link
            href="/"
            className="mt-6 block text-center text-xs font-bold text-[#aaa69c] underline underline-offset-4 transition hover:text-[#f5f0e8]"
          >
            返回網站
          </Link>
        </div>
      </main>
    </div>
  );
}
