import Link from "next/link";
import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/constants";
import { getBooks, getCategories, getCoverUrl, type BookFilters } from "@/lib/books";
import BookCard from "@/components/BookCard";
import Shelf from "@/components/Shelf";

export const metadata: Metadata = { title: `مكتبة ${SITE_NAME}` };

type SearchParams = Promise<{ q?: string; category?: string; sort?: string }>;

export default async function LibraryPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const filters: BookFilters = {
    q: params.q,
    category: params.category,
    sort: (params.sort as BookFilters["sort"]) ?? "newest",
  };

  const [categories, books] = await Promise.all([getCategories(), getBooks(filters)]);
  const categoryName = new Map(categories.map((c) => [c.slug, c.name]));
  const covers = new Map(
    await Promise.all(
      books.map(async (b) => [b.id, await getCoverUrl(b.cover_path)] as const)
    )
  );

  // تجميع الكتب على رفوف حسب التصنيف
  const shelves = categories
    .map((c) => ({ category: c, items: books.filter((b) => b.category_slug === c.slug) }))
    .filter((s) => s.items.length > 0);

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-bold">مكتبة {SITE_NAME}</h1>
        <p className="mt-2 text-stone-600">كتبي الرقمية، منظمة حسب المجال والمستوى.</p>
      </header>

      <form className="mb-8 grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 md:grid-cols-[1fr_200px_180px_auto]">
        <input
          name="q"
          defaultValue={params.q ?? ""}
          placeholder="ابحث بالعنوان أو المؤلف"
          className="rounded-xl border border-stone-300 px-4 py-2.5 outline-none focus:border-indigo-500"
        />
        <select
          name="category"
          defaultValue={params.category ?? ""}
          className="rounded-xl border border-stone-300 px-3 py-2.5"
        >
          <option value="">كل التصنيفات</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>{c.name}</option>
          ))}
        </select>
        <select
          name="sort"
          defaultValue={params.sort ?? "newest"}
          className="rounded-xl border border-stone-300 px-3 py-2.5"
        >
          <option value="newest">الأحدث إضافة</option>
          <option value="oldest">الأقدم إضافة</option>
          <option value="title">العنوان</option>
          <option value="category">التصنيف</option>
        </select>
        <button className="rounded-xl bg-indigo-700 px-6 py-2.5 font-semibold text-white">بحث</button>
      </form>

      {books.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-stone-300 p-10 text-center text-stone-500">
          لا توجد كتب مطابقة. <Link href="/library" className="text-indigo-700 underline">إعادة الضبط</Link>
        </p>
      ) : params.category || params.q || params.sort === "title" || params.sort === "oldest" ? (
        <Shelf title={`النتائج (${books.length})`}>
          {books.map((b) => (
            <BookCard key={b.id} book={b} categoryName={categoryName.get(b.category_slug) ?? ""} coverUrl={covers.get(b.id) ?? null} />
          ))}
        </Shelf>
      ) : (
        shelves.map(({ category, items }) => (
          <Shelf key={category.id} title={category.name}>
            {items.map((b) => (
              <BookCard key={b.id} book={b} categoryName={category.name} coverUrl={covers.get(b.id) ?? null} />
            ))}
          </Shelf>
        ))
      )}
    </div>
  );
}
