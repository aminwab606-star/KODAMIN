"use client";

import { useActionState } from "react";
import { LANGUAGES, LEVELS } from "@/lib/constants";
import type { Category } from "@/lib/books";

type Result = { error?: string; ok?: boolean };
type Action = (prev: Result, form: FormData) => Promise<Result>;

type Initial = {
  title?: string;
  author?: string;
  description?: string | null;
  category_slug?: string;
  language?: string;
  level?: string;
  allow_download?: boolean;
  is_visible?: boolean;
};

export default function BookForm({
  action,
  categories,
  initial,
  requirePdf,
}: {
  action: Action;
  categories: Category[];
  initial?: Initial;
  requirePdf: boolean;
}) {
  const [state, formAction, pending] = useActionState<Result, FormData>(action, {});

  return (
    <form action={formAction} className="grid gap-5 rounded-2xl bg-white p-6 shadow-sm md:grid-cols-2">
      <label className="space-y-1.5 md:col-span-2">
        <span className="text-sm font-medium">عنوان الكتاب *</span>
        <input name="title" required defaultValue={initial?.title ?? ""} className="w-full rounded-xl border border-stone-300 px-4 py-2.5" />
      </label>

      <label className="space-y-1.5">
        <span className="text-sm font-medium">اسم المؤلف *</span>
        <input name="author" required defaultValue={initial?.author ?? ""} className="w-full rounded-xl border border-stone-300 px-4 py-2.5" />
      </label>

      <label className="space-y-1.5">
        <span className="text-sm font-medium">التصنيف *</span>
        <select name="category_slug" required defaultValue={initial?.category_slug ?? ""} className="w-full rounded-xl border border-stone-300 px-3 py-2.5">
          <option value="" disabled>اختر التصنيف</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </label>

      <label className="space-y-1.5">
        <span className="text-sm font-medium">اللغة *</span>
        <select name="language" required defaultValue={initial?.language ?? "ar"} className="w-full rounded-xl border border-stone-300 px-3 py-2.5">
          {LANGUAGES.map((l) => (<option key={l.value} value={l.value}>{l.label}</option>))}
        </select>
      </label>

      <label className="space-y-1.5">
        <span className="text-sm font-medium">المستوى الدراسي *</span>
        <select name="level" required defaultValue={initial?.level ?? "other"} className="w-full rounded-xl border border-stone-300 px-3 py-2.5">
          {LEVELS.map((l) => (<option key={l.value} value={l.value}>{l.label}</option>))}
        </select>
      </label>

      <label className="space-y-1.5 md:col-span-2">
        <span className="text-sm font-medium">وصف الكتاب</span>
        <textarea name="description" rows={4} defaultValue={initial?.description ?? ""} className="w-full rounded-xl border border-stone-300 px-4 py-2.5" />
      </label>

      <label className="space-y-1.5">
        <span className="text-sm font-medium">ملف PDF {requirePdf ? "*" : "(اختياري للتعديل)"}</span>
        <input name="pdf" type="file" accept="application/pdf" required={requirePdf} className="block w-full text-sm" />
        <span className="text-xs text-stone-500">الحد الأقصى 50 ميغابايت.</span>
      </label>

      <label className="space-y-1.5">
        <span className="text-sm font-medium">صورة الغلاف</span>
        <input name="cover" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm" />
        <span className="text-xs text-stone-500">JPG أو PNG أو WebP، حتى 5 ميغابايت.</span>
      </label>

      <div className="flex flex-wrap gap-6 md:col-span-2">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_visible" defaultChecked={initial?.is_visible ?? true} /> ظاهر في المكتبة
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="allow_download" defaultChecked={initial?.allow_download ?? false} /> السماح بالتحميل
        </label>
      </div>

      {state.error && <p className="text-sm text-rose-600 md:col-span-2">{state.error}</p>}
      {state.ok && <p className="text-sm text-emerald-700 md:col-span-2">تم الحفظ.</p>}

      <div className="md:col-span-2">
        <button disabled={pending} className="rounded-xl bg-indigo-700 px-8 py-2.5 font-semibold text-white disabled:opacity-60">
          {pending ? "جارٍ الحفظ…" : "حفظ"}
        </button>
      </div>
    </form>
  );
}
