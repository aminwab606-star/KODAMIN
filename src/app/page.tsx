import Link from "next/link";
import { SITE_NAME, ASSISTANT_NAME } from "@/lib/constants";
import { getBooks, getCategories, getCoverUrl } from "@/lib/books";
import BookCard from "@/components/BookCard";

const learningAreas = [
  { icon: "🎓", title: "الدراسة الجامعية", desc: "مساحة للمواد الجامعية والمراجع حسب التخصص والسداسي.", href: "/library?category=university", tag: "المكتبة الجامعية" },
  { icon: "📘", title: "البكالوريا", desc: "مراجع وكتب للمراجعة والاستعداد للامتحانات.", href: "/library?category=baccalaureate", tag: "مكتبة البكالوريا" },
  { icon: "🧠", title: "المساعد الذكي", desc: "مساعد دراسي قيد التطوير لمرافقة رحلة التعلّم.", href: "/assistant", tag: "KODAMIN AI" },
  { icon: "📚", title: "المكتبة الرقمية", desc: "اكتشف الكتب ورتّب بحثك حسب المجال واللغة والمستوى.", href: "/library", tag: "تصفح الكتب" },
];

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
    <div className="space-y-16 pb-10">
      <section className="relative isolate overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-14 text-white shadow-xl md:px-14 md:py-20">
        <div aria-hidden="true" className="absolute -left-20 -top-24 -z-10 h-80 w-80 rounded-full bg-indigo-500/30 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-32 right-1/3 -z-10 h-80 w-80 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-indigo-100">
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> منصة التعلّم والمعرفة
          </span>
          <h1 className="mt-7 text-4xl font-black leading-tight md:text-6xl">
            تعلّم اليوم، <span className="text-cyan-300">وابنِ غداً.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-300 md:text-lg">
            {SITE_NAME} فضاؤك الرقمي للدراسة والجامعة والقراءة. اجمع مراجعك، اكتشف مجالات جديدة، واجعل المعرفة أقرب إليك في مكان واحد.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/library" className="rounded-xl bg-white px-6 py-3 font-bold text-slate-950 transition hover:bg-cyan-100">اكتشف المكتبة ←</Link>
            <Link href="/assistant" className="rounded-xl border border-white/30 px-6 py-3 font-semibold text-white transition hover:bg-white/10">تعرّف على {ASSISTANT_NAME}</Link>
          </div>
          <div className="mt-12 grid max-w-xl grid-cols-3 gap-4 border-t border-white/15 pt-6">
            <div><p className="text-2xl font-black">{categories.length.toLocaleString("ar-MA")}</p><p className="mt-1 text-xs text-slate-400">مجالات للقراءة</p></div>
            <div><p className="text-2xl font-black">{allBooks.length.toLocaleString("ar-MA")}</p><p className="mt-1 text-xs text-slate-400">كتاب متاح</p></div>
            <div><p className="text-2xl font-black">24/7</p><p className="mt-1 text-xs text-slate-400">فضاء للتعلّم</p></div>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-sm font-bold text-indigo-700">ابدأ من هنا</p><h2 className="mt-1 text-2xl font-black">كل ما تحتاجه في مسارك الدراسي</h2><p className="mt-2 text-sm text-stone-500">مساحات منظمة تجمع الموارد التعليمية والقراءة.</p></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {learningAreas.map((area) => (
            <Link key={area.title} href={area.href} className="group rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg">
              <div className="flex items-start justify-between gap-4"><span className="text-3xl">{area.icon}</span><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">{area.tag}</span></div>
              <h3 className="mt-5 text-xl font-bold group-hover:text-indigo-700">{area.title}</h3>
              <p className="mt-2 text-sm leading-7 text-stone-500">{area.desc}</p>
              <span className="mt-4 inline-block text-sm font-bold text-indigo-700">استكشف القسم ←</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-6 flex items-end justify-between gap-3">
          <div><p className="text-sm font-bold text-indigo-700">رفوف المعرفة</p><h2 className="mt-1 text-2xl font-black">تصفّح حسب المجال</h2></div>
          <Link href="/library" className="text-sm font-bold text-indigo-700 hover:underline">كل الكتب ←</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((category, index) => (
            <Link key={category.id} href={`/library?category=${category.slug}`} className="rounded-2xl border border-stone-200 bg-white p-5 text-center transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md">
              <span className="mb-3 block text-3xl" aria-hidden="true">{["⚖️", "🧬", "➗", "🌐", "🌍", "📖", "🌱", "🎓", "📝", "✨"][index % 10]}</span>
              <span className="text-sm font-bold">{category.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-6 flex items-end justify-between gap-3">
          <div><p className="text-sm font-bold text-indigo-700">وصل حديثاً</p><h2 className="mt-1 text-2xl font-black">أحدث الكتب في المكتبة</h2></div>
          <Link href="/library" className="text-sm font-bold text-indigo-700 hover:underline">عرض المكتبة ←</Link>
        </div>
        {latest.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center"><p className="font-bold text-stone-700">رفوفنا تنتظر أول كتاب!</p><p className="mt-2 text-sm text-stone-500">يمكن للمسؤول إضافة الكتب من لوحة إدارة المكتبة.</p></div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {latest.map((book) => <BookCard key={book.id} book={book} categoryName={categoryNames.get(book.category_slug) ?? ""} coverUrl={covers.get(book.id) ?? null} />)}
          </div>
        )}
      </section>
      <footer className="rounded-2xl border border-stone-200 bg-white px-6 py-8 text-center">
        <p className="text-lg font-black">{SITE_NAME}</p>
        <p className="mt-2 text-sm text-stone-500">مساحة واحدة، أبواب كثيرة للمعرفة.</p>
      </footer>
    </div>
  );
}
