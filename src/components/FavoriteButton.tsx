"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { toggleFavorite } from "@/app/library/actions";

export default function FavoriteButton({
  bookId,
  initial,
  loggedIn,
}: {
  bookId: string;
  initial: boolean;
  loggedIn: boolean;
}) {
  const [isFav, setIsFav] = useState(initial);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!loggedIn) {
    return (
      <span className="text-sm text-stone-500">
        <Link href="/account/login" className="text-indigo-700 underline">سجّل الدخول</Link> لإضافة الكتاب إلى المفضلة.
      </span>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <button
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const res = await toggleFavorite(bookId);
            if (res.error) setMessage(res.error);
            else if (typeof res.isFavorite === "boolean") setIsFav(res.isFavorite);
          })
        }
        className={`rounded-xl border px-5 py-3 font-semibold ${
          isFav ? "border-rose-300 bg-rose-50 text-rose-700" : "border-stone-300 bg-white text-stone-700"
        }`}
      >
        {isFav ? "♥ في المفضلة" : "♡ أضف إلى المفضلة"}
      </button>
      {message && <span className="text-sm text-rose-600">{message}</span>}
    </div>
  );
}
