"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LANGUAGES, LEVELS, MAX_COVER_BYTES, MAX_PDF_BYTES } from "@/lib/constants";
import type { Book, Category } from "@/lib/books";

const emptyForm = {
  title: "", author: "", description: "", category_slug: "misc",
  language: "ar", level: "university", allow_download: false, is_visible: true,
};

export default function AdminLibraryManager({ initialBooks, initialCategories }: {
  initialBooks: Book[];
  initialCategories: Category[];
}) {
  const supabase = createClient();
  const router = useRouter();
  const [books, setBooks] = useState(initialBooks);
  const [categories, setCategories] = useState(initialCategories);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [pdf, setPdf] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [categoryName, setCategoryName] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => { setBooks(initialBooks); setCategories(initialCategories); }, [initialBooks, initialCategories]);

  function update<K extends keyof typeof emptyForm>(key: K, value: (typeof emptyForm)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function startEdit(book: Book) {
    setEditing(book.id);
    setForm({
      title: book.title, author: book.author, description: book.description ?? "",
      category_slug: book.category_slug, language: book.language, level: book.level,
      allow_download: book.allow_download, is_visible: book.is_visible,
    });
    setPdf(null); setCover(null); setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditing(null); setForm(emptyForm); setPdf(null); setCover(null);
    const formEl = document.getElementById("book-form") as HTMLFormElement | null;
    formEl?.reset();
  }

  async function saveBook(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    if (!editing && !pdf) { setMessage("اختر ملف PDF للكتاب."); setBusy(false); return; }
    if (pdf && (pdf.type !== "application/pdf" || pdf.size > MAX_PDF_BYTES)) {
      setMessage("يجب أن يكون الملف PDF وألا يتجاوز 50 ميغابايت."); setBusy(false); return;
    }
    if (cover && (!["image/jpeg", "image/png", "image/webp"].includes(cover.type) || cover.size > MAX_COVER_BYTES)) {
      setMessage("الغلاف يجب أن يكون JPG أو PNG أو WebP وألا يتجاوز 5 ميغابايت."); setBusy(false); return;
    }

    const existing = books.find((b) => b.id === editing);
    const stamp = crypto.randomUUID();
    let pdfPath = existing?.pdf_path ?? "";
    let coverPath = existing?.cover_path ?? null;
    try {
      if (pdf) {
        pdfPath = `${stamp}/${pdf.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
        const { error } = await supabase.storage.from("books-pdf").upload(pdfPath, pdf, { contentType: "application/pdf", upsert: false });
        if (error) throw error;
      }
      if (cover) {
        coverPath = `${stamp}/cover.${cover.name.split(".").pop()?.toLowerCase() || "jpg"}`;
        const { error } = await supabase.storage.from("book-covers").upload(coverPath, cover, { contentType: cover.type, upsert: false });
        if (error) throw error;
      }

      const payload = {
        ...form, pdf_path: pdfPath, cover_path: coverPath,
        file_size_bytes: pdf?.size ?? existing?.file_size_bytes ?? null,
        updated_at: new Date().toISOString(),
      };
      const result = editing
        ? await supabase.from("books").update(payload).eq("id", editing)
        : await supabase.from("books").insert(payload);
      if (result.error) throw result.error;

      if (editing && existing) {
        if (pdf && existing.pdf_path) await supabase.storage.from("books-pdf").remove([existing.pdf_path]);
        if (cover && existing.cover_path) await supabase.storage.from("book-covers").remove([existing.cover_path]);
      }
      setMessage("تم حفظ الكتاب بنجاح.");
      resetForm();
      await reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "حدث خطأ أثناء حفظ الكتاب.");
    } finally { setBusy(false); }
  }

  async function reload() {
    const [b, c] = await Promise.all([
      supabase.from("books").select("*").order("created_at", { ascending: false }),
      supabase.from("book_categories").select("id,slug,name").order("created_at"),
    ]);
    if (b.data) setBooks(b.data as Book[]);
    if (c.data) setCategories(c.data as Category[]);
    router.refresh();
  }

  async function toggleVisibility(book: Book) {
    const { error } = await supabase.from("books").update({ is_visible: !book.is_visible }).eq("id", book.id);
    if (error) { setMessage(error.message); return; }
    await reload();
  }

  async function deleteBook(book: Book) {
    if (!window.confirm(`حذف كتاب «${book.title}» نهائياً؟`)) return;
    const { error } = await supabase.from("books").delete().eq("id", book.id);
    if (error) { setMessage(error.message); return; }
    await Promise.all([
      supabase.storage.from("books-pdf").remove([book.pdf_path]),
      book.cover_path ? supabase.storage.from("book-covers").remove([book.cover_path]) : Promise.resolve({ data: null, error: null }),
    ]);
    await reload();
  }

  async function addCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!categoryName.trim() || !categorySlug.trim()) return;
    const { error } = await supabase.from("book_categories").insert({
      name: categoryName.trim(), slug: categorySlug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-"),
    });
    if (error) { setMessage(error.message); return; }
    setCategoryName(""); setCategorySlug(""); await reload();
  }

  async function removeCategory(category: Category) {
    if (!window.confirm(`حذف تصنيف «${category.name}»؟ يجب ألا تكون هناك كتب مرتبطة به.`)) return;
    const { error } = await supabase.from("book_categories").delete().eq("id", category.id);
    if (error) { setMessage("تعذّر حذف التصنيف. تأكد من عدم وجود كتب مرتبطة به."); return; }
    await reload();
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-3xl font-bold">إدارة مكتبة KODAMIN</h1><p className="mt-1 text-stone-600">أضف الكتب ونظّم التصنيفات وتحكّم في ظهور المحتوى.</p></div>
        <button onClick={logout} className="rounded-xl border border-stone-300 px-4 py-2 text-sm">تسجيل الخروج</button>
      </div>
      {message && <p role="status" className="rounded-xl bg-indigo-50 p-3 text-sm text-indigo-900">{message}</p>}

      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-xl font-bold">{editing ? "تعديل كتاب" : "إضافة كتاب جديد"}</h2>
        <form id="book-form" onSubmit={saveBook} className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-1 text-sm">عنوان الكتاب *
            <input required maxLength={180} value={form.title} onChange={(e) => update("title", e.target.value)} className="rounded-xl border border-stone-300 px-3 py-2.5" />
          </label>
          <label className="grid gap-1 text-sm">اسم المؤلف *
            <input required value={form.author} onChange={(e) => update("author", e.target.value)} className="rounded-xl border border-stone-300 px-3 py-2.5" />
          </label>
          <label className="grid gap-1 text-sm">التصنيف
            <select value={form.category_slug} onChange={(e) => update("category_slug", e.target.value)} className="rounded-xl border border-stone-300 px-3 py-2.5">
              {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm">اللغة
            <select value={form.language} onChange={(e) => update("language", e.target.value)} className="rounded-xl border border-stone-300 px-3 py-2.5">
              {LANGUAGES.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm">المستوى الدراسي
            <select value={form.level} onChange={(e) => update("level", e.target.value)} className="rounded-xl border border-stone-300 px-3 py-2.5">
              {LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm">ملف PDF {editing ? "(اختياري عند التعديل)" : "*"}
            <input type="file" accept="application/pdf,.pdf" required={!editing} onChange={(e) => setPdf(e.target.files?.[0] ?? null)} className="rounded-xl border border-stone-300 px-3 py-2.5" />
            <span className="text-xs text-stone-500">PDF فقط، الحد الأقصى 50 MB.</span>
          </label>
          <label className="grid gap-1 text-sm">غلاف الكتاب
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setCover(e.target.files?.[0] ?? null)} className="rounded-xl border border-stone-300 px-3 py-2.5" />
            <span className="text-xs text-stone-500">JPG أو PNG أو WebP، الحد الأقصى 5 MB.</span>
          </label>
          <label className="grid gap-1 text-sm md:col-span-2">وصف الكتاب
            <textarea maxLength={2000} rows={4} value={form.description} onChange={(e) => update("description", e.target.value)} className="rounded-xl border border-stone-300 px-3 py-2.5" />
          </label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.allow_download} onChange={(e) => update("allow_download", e.target.checked)} /> السماح بالتحميل (للملفات التي تملك حق توزيعها فقط)</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_visible} onChange={(e) => update("is_visible", e.target.checked)} /> إظهار الكتاب في المكتبة</label>
          <div className="flex flex-wrap gap-2 md:col-span-2">
            <button disabled={busy} className="rounded-xl bg-indigo-700 px-6 py-2.5 font-semibold text-white disabled:opacity-50">{busy ? "جارٍ الحفظ…" : "حفظ الكتاب"}</button>
            {editing && <button type="button" onClick={resetForm} className="rounded-xl border border-stone-300 px-5 py-2.5">إلغاء التعديل</button>}
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-xl font-bold">التصنيفات</h2>
        <form onSubmit={addCategory} className="mb-4 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <input required value={categoryName} onChange={(e) => setCategoryName(e.target.value)} placeholder="اسم التصنيف بالعربية" className="rounded-xl border border-stone-300 px-3 py-2" />
          <input required value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)} placeholder="slug مثل law أو novels" className="rounded-xl border border-stone-300 px-3 py-2" dir="ltr" />
          <button className="rounded-xl bg-stone-900 px-4 py-2 font-semibold text-white">إضافة تصنيف</button>
        </form>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => <span key={c.id} className="inline-flex items-center gap-2 rounded-full bg-stone-100 px-3 py-1.5 text-sm">{c.name}<button onClick={() => removeCategory(c)} aria-label={`حذف ${c.name}`} className="font-bold text-rose-600">×</button></span>)}
        </div>
      </section>

      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-xl font-bold">الكتب المسجلة ({books.length})</h2>
        <div className="divide-y divide-stone-100">
          {books.map((book) => <div key={book.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div><p className="font-semibold">{book.title}</p><p className="text-xs text-stone-500">{categories.find((c) => c.slug === book.category_slug)?.name} · {book.is_visible ? "ظاهر" : "مخفي"}</p></div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => startEdit(book)} className="rounded-lg border px-3 py-1.5 text-sm">تعديل</button>
              <button onClick={() => toggleVisibility(book)} className="rounded-lg border px-3 py-1.5 text-sm">{book.is_visible ? "إخفاء" : "نشر"}</button>
              <button onClick={() => deleteBook(book)} className="rounded-lg border border-rose-200 px-3 py-1.5 text-sm text-rose-700">حذف</button>
            </div>
          </div>)}
          {books.length === 0 && <p className="py-8 text-center text-stone-500">لم تتم إضافة أي كتاب بعد.</p>}
        </div>
      </section>
    </div>
  );
}
