import Link from "next/link";
import Image from "next/image";
import type { Book } from "@/lib/books";
import { LANGUAGES, LEVELS } from "@/lib/constants";

type Props = { book: Book; categoryName: string; coverUrl: string | null };

export default function BookCard({ book, categoryName, coverUrl }: Props) {
  const lang = LANGUAGES.find((l) => l.value === book.language)?.label ?? book.language;
  const level = LEVELS.find((l) => l.value === book.level)?.label ?? book.level;

  return (
    <Link
      href={`/library/${book.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative aspect-[3/4] w-full bg-gradient-to-br from-indigo-100 to-stone-200">
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt={`غلاف ${book.title}`}
            fill
            sizes="(max-width: 640px) 50vw, 220px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-4 text-center text-lg font-bold text-indigo-900">
            {book.title}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 text-sm font-semibold text-stone-900">{book.title}</h3>
        <p className="line-clamp-1 text-xs text-stone-500">{book.author}</p>
        <div className="mt-auto flex flex-wrap gap-1 pt-2 text-[11px]">
          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-indigo-700">{categoryName}</span>
          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-stone-600">{lang}</span>
          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-stone-600">{level}</span>
        </div>
      </div>
    </Link>
  );
}
