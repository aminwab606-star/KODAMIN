import { createClient } from "@/lib/supabase/server";

export type Category = { id: string; slug: string; name: string };

export type Book = {
  id: string;
  title: string;
  author: string;
  description: string | null;
  category_slug: string;
  language: string;
  level: string;
  pdf_path: string;
  cover_path: string | null;
  file_size_bytes: number | null;
  allow_download: boolean;
  is_visible: boolean;
  created_at: string;
};

export type BookFilters = {
  q?: string;
  category?: string;
  sort?: "newest" | "oldest" | "title" | "category";
};

export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("book_categories")
    .select("id, slug, name")
    .order("created_at", { ascending: true });
  return (data ?? []) as Category[];
}

export async function getBooks(filters: BookFilters = {}): Promise<Book[]> {
  const supabase = await createClient();
  let query = supabase.from("books").select("*");

  if (filters.category) query = query.eq("category_slug", filters.category);
  if (filters.q) {
    const term = filters.q.replace(/[%,]/g, " ").trim();
    if (term) query = query.or(`title.ilike.%${term}%,author.ilike.%${term}%`);
  }

  switch (filters.sort) {
    case "oldest":
      query = query.order("created_at", { ascending: true });
      break;
    case "title":
      query = query.order("title", { ascending: true });
      break;
    case "category":
      query = query.order("category_slug", { ascending: true }).order("title", { ascending: true });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  const { data } = await query;
  return (data ?? []) as Book[];
}

export async function getBook(id: string): Promise<Book | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("books").select("*").eq("id", id).maybeSingle();
  return (data as Book | null) ?? null;
}

export async function getCoverUrl(path: string | null): Promise<string | null> {
  if (!path) return null;
  const supabase = await createClient();
  const { data } = supabase.storage.from("book-covers").getPublicUrl(path);
  return data.publicUrl;
}

export async function getSignedPdfUrl(path: string, expiresIn = 3600): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.storage.from("books-pdf").createSignedUrl(path, expiresIn);
  return data?.signedUrl ?? null;
}

export async function getUserBookState(bookId: string) {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return { user: null, isFavorite: false, lastPage: 1 };

  const [fav, progress] = await Promise.all([
    supabase.from("book_favorites").select("book_id").eq("book_id", bookId).maybeSingle(),
    supabase.from("reading_progress").select("last_page").eq("book_id", bookId).maybeSingle(),
  ]);

  return {
    user: userData.user,
    isFavorite: !!fav.data,
    lastPage: progress.data?.last_page ?? 1,
  };
}
