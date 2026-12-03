"use client";

import { signIn } from "next-auth/react";

export function LoginButton({
  callbackUrl = "/",
  label = "使用 Google 登入",
}: {
  callbackUrl?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => signIn("google", { callbackUrl })}
      className="flex w-full items-center justify-center gap-3 rounded-full bg-[#f4ba3b] px-6 py-4 text-xs font-black tracking-[0.12em] text-[#11110f] shadow-[0_8px_24px_rgba(244,186,59,0.22)] transition hover:bg-[#f7c85c]"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4">
        <path
          fill="currentColor"
          d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.48-1.74 4.35-5.27 4.35-3.17 0-5.76-2.62-5.76-5.85s2.59-5.85 5.76-5.85c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.79 4.2 14.7 3.3 12.17 3.3 7.21 3.3 3.2 7.31 3.2 12.28s4.01 8.98 8.97 8.98c5.18 0 8.62-3.64 8.62-8.77 0-.59-.07-1.04-.14-1.39Z"
        />
      </svg>
      {label}
    </button>
  );
}
