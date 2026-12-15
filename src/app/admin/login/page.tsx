"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    setLoading(false);
    if (error) {
      setError("بيانات الدخول غير صحيحة.");
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-sm rounded-2xl bg-white p-8 shadow-lg">
      <h1 className="mb-6 text-2xl font-bold">تسجيل دخول الإدارة</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <input name="email" type="email" required placeholder="البريد الإلكتروني" className="w-full rounded-xl border border-stone-300 px-4 py-2.5" />
        <input name="password" type="password" required placeholder="كلمة المرور" className="w-full rounded-xl border border-stone-300 px-4 py-2.5" />
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <button disabled={loading} className="w-full rounded-xl bg-indigo-700 py-2.5 font-semibold text-white disabled:opacity-60">
          {loading ? "جارٍ الدخول…" : "دخول"}
        </button>
      </form>
    </div>
  );
}
