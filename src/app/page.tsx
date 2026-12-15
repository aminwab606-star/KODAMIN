import Link from "next/link";
import { SITE_NAME, ASSISTANT_NAME } from "@/lib/constants";
import { getBooks, getCategories, getCoverUrl } from "@/lib/books";
import BookCard from "@/components/BookCard";

export default async function Home() {
  const [categories, allBooks] = await Promise.all([
    getCategories(),
    getBooks({ sort: "newest" }),
  ]);
  const latest = allBooks.slice(0, 4);
  const categoryNames = new Map(categories.map((category) => [category.slug, category.name]));
  const covers = new Map(
    await Promise.all(latest.map(async (book) => [book.id, await getCoverUrl(book.cover_path)] as const))
  );

  return (
    <div className="space-y-12">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-l from-indigo-700 via-indigo-800 to-slate-900 p-8 text-white md:p-12">
        <p className="text-sm font-semibold tracking-wide text-indigo-200">منصتك، عالمك، مستقبلك</p>
        <h1 className="mt-3 text-3xl font-bold leading-relaxed md:text-5xl">
          مرحباً بك في {SITE_NAME}
        </h1>
        <p className="mt-4 max-w-2xl leading-8 text-indigo-100">
          منصتك التعليمية ومكتبتك الرقمية. اقرأ كتبك، نظّمها حسب المجال والمستوى، واكتشف
          موارد تساعدك على الدراسة والتعلّم مع مساعد {ASSISTANT_NAME}.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/library" className="rounded-xl bg-white px-5 py-3 font-semibold text-indigo-800">
            تصفح المكتبة
          </Link>
          <Link href="/assistant" className="rounded-xl border border-white/40 px-5 py-3 font-semibold text-white">
            اكتشف {ASSISTANT_NAME}
          </Link>
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">اكتشف حسب المجال</h2>
            <p className="mt-1 text-sm text-stone-500">اختر الرف الذي يناسب رحلة تعلّمك.</p>
          </div>
          <Link href="/library" className="text-sm font-semibold text-indigo-700 hover:underline">كل الكتب</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              href={`/library?category=${category.slug}`}
              className="rounded-2xl border border-stone-200 bg-white p-4 text-center shadow-sm transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md"
            >
              <span className="mb-2 block text-2xl" aria-hidden="true">
                {["⚖️", "🧬", "➗", "🌐", "🌍", "📖", "🌱", "🎓", "📝", "✨"][index % 10]}
              </span>
              <span className="text-sm font-semibold">{category.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">أضيفت حديثاً</h2>
            <p className="mt-1 text-sm text-stone-500">آخر الكتب التي وصلت إلى مكتبة KODAMIN.</p>
          </div>
          <Link href="/library" className="text-sm font-semibold text-indigo-700 hover:underline">عرض المكتبة</Link>
        </div>
        {latest.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-stone-300 p-8 text-center text-stone-500">
            المكتبة تنتظر أول كتاب. ستظهر الإضافات الجديدة هنا.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {latest.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                categoryName={categoryNames.get(book.category_slug) ?? ""}
                coverUrl={covers.get(book.id) ?? null}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
