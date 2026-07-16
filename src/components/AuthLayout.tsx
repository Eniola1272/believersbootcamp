import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,#F3F4FF_0%,#FFFFFF_100%)] px-4 py-10">
      <section className="w-full max-w-md animate-fade-in rounded-3xl border border-white/70 bg-white/95 p-8 shadow-[0_24px_80px_rgba(124,58,237,0.14)]">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#7C3AED] text-white shadow-lg shadow-purple-200">
            <ShieldCheck className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-950">
            Believers Bootcamp
          </h1>
          <p className="mt-2 text-sm text-gray-500">Admin portal</p>
        </div>
        {children}
      </section>
    </main>
  );
}
