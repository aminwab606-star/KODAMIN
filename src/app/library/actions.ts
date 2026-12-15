"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function toggleFavorite(bookId: string) {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return { error: "يجب تسجيل الدخول لإضافة الكتب إلى المفضلة." };

  const { data: existing } = await supabase
    .from("book_favorites")
    .select("book_id")
    .eq("book_id", bookId)
    .maybeSingle();

  if (existing) {
    await supabase.from("book_favorites").delete().eq("book_id", bookId);
  } else {
    await supabase.from("book_favorites").insert({ user_id: userData.user.id, book_id: bookId });
  }
  revalidatePath(`/library/${bookId}`);
  return { isFavorite: !existing };
}

export async function saveLastPage(bookId: string, page: number) {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return { ok: false };

  await supabase.from("reading_progress").upsert(
    {
      user_id: userData.user.id,
      book_id: bookId,
      last_page: Math.max(1, Math.floor(page)),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,book_id" }
  );
  return { ok: true };
}
