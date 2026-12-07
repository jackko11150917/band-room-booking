import Link from "next/link";
import { AuthGateCard } from "@/components/AuthGateCard";
import { LoginButton } from "@/app/login/LoginButton";

export function AdminLogin() {
  return (
    <AuthGateCard
      title="管理員登入"
      description="請使用已授權嘅 Google 管理員帳戶登入，即可核對 PayMe 付款並管理所有預約。"
      footer={
        <Link
          href="/"
          className="block text-center text-xs font-medium text-[#5F6560] underline underline-offset-4 transition hover:text-[#141615]"
        >
          返回預約網站
        </Link>
      }
    >
      <LoginButton callbackUrl="/admin" />
    </AuthGateCard>
  );
}
