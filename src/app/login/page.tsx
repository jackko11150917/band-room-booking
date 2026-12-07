import Link from "next/link";
import { AuthGateCard } from "@/components/AuthGateCard";
import { LoginButton } from "./LoginButton";

export default function LoginPage() {
  return (
    <AuthGateCard
      title="登入帳戶"
      description="使用 Google 登入後，你可以喺「我的預約」隨時查看核實進度及自動填入聯絡資料；獲授權嘅管理員會自動開通後台權限。"
      footer={
        <Link
          href="/"
          className="block text-center text-xs font-medium text-[#5F6560] underline underline-offset-4 transition hover:text-[#141615]"
        >
          返回預約頁面
        </Link>
      }
    >
      <LoginButton callbackUrl="/my-bookings" />
    </AuthGateCard>
  );
}
