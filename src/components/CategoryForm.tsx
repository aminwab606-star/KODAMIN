"use client";

import { useActionState } from "react";
import { createCategory } from "@/app/admin/actions";

export default function CategoryForm() {
  const [state, action, pending] = useActionState(createCategory, {});
  return (
    <form action={action} className="flex flex-wrap items-start gap-3 rounded-2xl bg-white p-5 shadow-sm">
      <input name="name" required placeholder="اسم التصنيف الجديد" className="min-w-64 rounded-xl border border-stone-300 px-4 py-2.5" />
      <button disabled={pending} className="rounded-xl bg-indigo-700 px-6 py-2.5 font-semibold text-white disabled:opacity-60">إضافة</button>
      {state.error && <p className="w-full text-sm text-rose-600">{state.error}</p>}
      {state.ok && <p className="w-full text-sm text-emerald-700">تمت الإضافة.</p>}
    </form>
  );
}
