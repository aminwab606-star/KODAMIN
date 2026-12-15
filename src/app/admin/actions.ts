"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/server";
import { LANGUAGES, LEVELS, MAX_COVER_BYTES, MAX_PDF_BYTES } from "@/lib/constants";

type Result = { error?: string; ok?: boolean; id?: string };

function text(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}

function validateMeta(form: FormData): string | null {
  if (!text(form, "title")) return "عنوان الكتاب مطلوب.";
  if (!text(form, "author")) return "اسم المؤلف مطلوب.";
  if (!text(form, "category_slug")) return "يجب اختيار التصنيف.";
  if (!LANGUAGES.some((l) => l.value === text(form, "language"))) return "لغة غير صالحة.";
  if (!LEVELS.some((l) => l.value === text(form, "level"))) return "مستوى دراسي غير صالح.";
  return null;
}

async function isPdfFile(file: File) {
  const header = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  return new TextDecoder().decode(header) === "%PDF-";
}

async function uploadCover(supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"], file: File) {
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = `${randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("book-covers").upload(path, file, { contentType: file.type });
  return error ? null : path;
}

export async function createBook(_prev: Result, form: FormData): Promise<Result> {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return { error: "غير مصرح لك." };

  const metaError = validateMeta(form);
  if (metaError) return { error: metaError };

  const pdf = form.get("pdf") as File | null;
  if (!pdf || pdf.size === 0) return { error: "ملف PDF مطلوب." };
  if (pdf.type !== "application/pdf" || !(await isPdfFile(pdf))) return { error: "الملف يجب أن يكون PDF صالحاً." };
  if (pdf.size > MAX_PDF_BYTES) return { error: "حجم الملف يتجاوز 50 ميغابايت." };

  const cover = form.get("cover") as File | null;
  let coverPath: string | null = null;
  if (cover && cover.size > 0) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(cover.type)) return { error: "الغلاف يجب أن يكون JPG أو PNG أو WebP." };
    if (cover.size > MAX_COVER_BYTES) return { error: "حجم الغلاف يتجاوز 5 ميغابايت." };
    coverPath = await uploadCover(supabase, cover);
  }

  const pdfPath = `${randomUUID()}.pdf`;
  const { error: upErr } = await supabase.storage.from("books-pdf").upload(pdfPath, pdf, { contentType: "application/pdf" });
  if (upErr) return { error: `تعذّر رفع الملف: ${upErr.message}` };

  const { data, error } = await supabase
    .from("books")
    .insert({
      title: text(form, "title"),
      author: text(form, "author"),
      description: text(form, "description") || null,
      category_slug: text(form, "category_slug"),
      language: text(form, "language"),
      level: text(form, "level"),
      pdf_path: pdfPath,
      cover_path: coverPath,
      file_size_bytes: pdf.size,
      allow_download: form.get("allow_download") === "on",
      is_visible: form.get("is_visible") === "on",
    })
    .select("id")
    .single();

  if (error) return { error: error.message };
  revalidatePath("/library");
  revalidatePath("/admin");
  redirect(`/admin/books/${data.id}`);
}

export async function updateBook(id: string, _prev: Result, form: FormData): Promise<Result> {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return { error: "غير مصرح لك." };

  const metaError = validateMeta(form);
  if (metaError) return { error: metaError };

  const { error } = await supabase
    .from("books")
    .update({
      title: text(form, "title"),
      author: text(form, "author"),
      description: text(form, "description") || null,
      category_slug: text(form, "category_slug"),
      language: text(form, "language"),
      level: text(form, "level"),
      allow_download: form.get("allow_download") === "on",
      is_visible: form.get("is_visible") === "on",
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { error: error.message };

  const cover = form.get("cover") as File | null;
  if (cover && cover.size > 0) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(cover.type)) return { error: "صيغة الغلاف غير مدعومة." };
    if (cover.size > MAX_COVER_BYTES) return { error: "حجم الغلاف يتجاوز 5 ميغابايت." };
    const newPath = await uploadCover(supabase, cover);
    if (newPath) await supabase.from("books").update({ cover_path: newPath }).eq("id", id);
  }

  revalidatePath("/library");
  revalidatePath(`/library/${id}`);
  revalidatePath(`/admin/books/${id}`);
  revalidatePath("/admin");
  return { ok: true };
}

export async function toggleVisibility(id: string, visible: boolean) {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return;
  await supabase.from("books").update({ is_visible: visible }).eq("id", id);
  revalidatePath("/library");
  revalidatePath("/admin");
}

export async function deleteBook(id: string) {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return;

  const { data: book } = await supabase.from("books").select("pdf_path, cover_path").eq("id", id).maybeSingle();
  if (book) {
    await supabase.storage.from("books-pdf").remove([book.pdf_path]);
    if (book.cover_path) await supabase.storage.from("book-covers").remove([book.cover_path]);
  }
  await supabase.from("books").delete().eq("id", id);

  revalidatePath("/library");
  revalidatePath("/admin");
  redirect("/admin");
}

export async function createCategory(_prev: Result, form: FormData): Promise<Result> {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return { error: "غير مصرح لك." };

  const name = text(form, "name");
  if (!name) return { error: "اسم التصنيف مطلوب." };
  const slug = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "") || randomUUID().slice(0, 8);

  const { error } = await supabase.from("book_categories").insert({ slug, name });
  if (error) return { error: error.message };

  revalidatePath("/admin/categories");
  revalidatePath("/library");
  return { ok: true };
}
