import type { ReactNode } from "react";
import { Navbar } from "./Navbar";

export function AuthGateCard({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar showSectionLinks={false} />
      <main className="grid flex-1 place-items-center px-5 py-16">
        <div className="w-full max-w-md rounded-lg border border-[#D8DCD5] bg-white p-7 sm:p-9">
          <h1 className="text-2xl font-bold tracking-tight text-[#141615]">
            {title}
          </h1>
          <div className="mt-3 text-sm leading-6 text-[#4E534F]">
            {description}
          </div>
          <div className="mt-7">{children}</div>
          {footer && <div className="mt-6">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
