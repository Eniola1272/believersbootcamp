"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AuthLayout } from "@/components/AuthLayout";
import { InputField } from "@/components/InputField";
import { PasswordField } from "@/components/PasswordField";
import { createClient } from "@/lib/supabase/client";
import { hasSupabaseEnv } from "@/lib/supabase/config";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("admin@believersbootcamp.local");
  const [password, setPassword] = useState("password");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    const next = searchParams.get("next") ?? "/dashboard";

    if (!hasSupabaseEnv()) {
      router.push(next);
      return;
    }

    const supabase = createClient();
    const { error: signInError } =
      (await supabase?.auth.signInWithPassword({ email, password })) ?? {};

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    router.push(next);
    router.refresh();
  };

  return (
    <AuthLayout>
      <form onSubmit={onSubmit} className="space-y-5">
        {!hasSupabaseEnv() ? (
          <div className="rounded-2xl border border-purple-100 bg-[#F3F0FF] px-4 py-3 text-sm font-medium leading-6 text-[#5B21B6]">
            Demo mode is active because Supabase environment variables are not set.
          </div>
        ) : null}
        {error ? (
          <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        ) : null}
        <InputField
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
        <button
          type="submit"
          disabled={loading}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#7C3AED] px-5 text-sm font-bold text-white shadow-lg shadow-purple-200 transition hover:bg-[#6D28D9] disabled:cursor-wait disabled:opacity-70"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Sign In
        </button>
      </form>
    </AuthLayout>
  );
}
