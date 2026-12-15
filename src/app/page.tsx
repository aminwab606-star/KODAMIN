import Link from "next/link";
import { SITE_NAME, ASSISTANT_NAME } from "@/lib/constants";
import { getBooks, getCategories } from "@/lib/books";

export default async function Home() {
  const [categories, latest] = await Promise.all([getCategories(), getBooks({ sort: "newest" })]);

  return (
    <div className="space-y-12">
      <section className="rounded-3xl bg-gradient-to-l from-indigo-700 to-indigo-900 p-10 text-white">
        <h1 className="text-3xl font-bold md:text-4xl">مرحباً بك في {SITE_NAME}</h1>
        <p className="mt-3 max-w-2xl text-indigo-100">
          منصتك التعليمية ومكتبتك الرقمية. اقرأ كتبك، نظّمها حسب المجال والمستوى، وتابع دراستك
          مع مساعد {ASSISTANT_NAME}.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/library" className="rounded-xl bg-white px-5 py-2.5 font-semibold text-indigo-800">
            تصفح المكتبة
          </Link>
          <Link href="/assistant" className="rounded-xl border border-white/40 px-5 py-2.5 font-semibold">
            {ASSISTANT_NAME}
          </Link>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">التصنيفات</h2>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/library?category=${c.slug}`}
              className="rounded-full border border-stone-200 bg-white px-4 py-2 text-sm hover:border-indigo-400 hover:text-indigo-700"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">أحدث الإضافات</h2>
          <Link href="/library" className="text-sm text-indigo-700 hover:underline">
            عرض الكل
          </Link>
        </div>
        {latest.length === 0 ? (
          <p className="text-stone-500">لا توجد كتب بعد.</p>
        ) : (
          <p className="text-stone-500">{latest.length} كتاب متاح في المكتبة.</p>
        )}
      </section>
    </div>
  );
}
