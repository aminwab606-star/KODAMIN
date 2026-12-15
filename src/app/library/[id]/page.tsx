import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getBook, getCategories, getCoverUrl, getUserBookState } from "@/lib/books";
import { LANGUAGES, LEVELS } from "@/lib/constants";
import FavoriteButton from "@/components/FavoriteButton";

export default async function BookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const book = await getBook(id);
  if (!book || !book.is_visible) notFound();

  const [categories, coverUrl, state] = await Promise.all([
    getCategories(),
    getCoverUrl(book.cover_path),
    getUserBookState(book.id),
  ]);
  const category = categories.find((c) => c.slug === book.category_slug);
  const lang = LANGUAGES.find((l) => l.value === book.language)?.label ?? book.language;
  const level = LEVELS.find((l) => l.value === book.level)?.label ?? book.level;

  return (
    <div className="grid gap-10 md:grid-cols-[280px_1fr]">
      <div className="relative mx-auto aspect-[3/4] w-full max-w-[280px] overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-100 to-stone-200 shadow-xl">
        {coverUrl ? (
          <Image src={coverUrl} alt={`غلاف ${book.title}`} fill sizes="280px" className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center p-6 text-center text-xl font-bold text-indigo-900">
            {book.title}
          </div>
        )}
      </div>

      <div className="space-y-5">
        <div>
          <p className="text-sm text-indigo-700">{category?.name}</p>
          <h1 className="mt-1 text-3xl font-bold">{book.title}</h1>
          <p className="mt-2 text-lg text-stone-600">{book.author}</p>
        </div>

        <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
          <div className="rounded-xl bg-white p-3 shadow-sm"><dt className="text-stone-500">اللغة</dt><dd className="font-semibold">{lang}</dd></div>
          <div className="rounded-xl bg-white p-3 shadow-sm"><dt className="text-stone-500">المستوى</dt><dd className="font-semibold">{level}</dd></div>
          <div className="rounded-xl bg-white p-3 shadow-sm"><dt className="text-stone-500">تاريخ الإضافة</dt><dd className="font-semibold">{new Date(book.created_at).toLocaleDateString("ar-MA")}</dd></div>
        </dl>

        {book.description && (
          <p className="leading-8 text-stone-700 whitespace-pre-line">{book.description}</p>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            href={`/library/${book.id}/read`}
            className="rounded-xl bg-indigo-700 px-6 py-3 font-semibold text-white hover:bg-indigo-800"
          >
            فتح القارئ
          </Link>
          <FavoriteButton bookId={book.id} initial={state.isFavorite} loggedIn={!!state.user} />
          {!book.allow_download && (
            <span className="text-xs text-stone-500">التحميل غير متاح لهذا الكتاب.</span>
          )}
        </div>
      </div>
    </div>
  );
}
