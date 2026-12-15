"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { saveLastPage } from "@/app/library/actions";
import FavoriteButton from "@/components/FavoriteButton";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

type Props = {
  bookId: string;
  title: string;
  fileUrl: string;
  allowDownload: boolean;
  initialPage: number;
  loggedIn: boolean;
  initialFavorite: boolean;
};

export default function PdfReader({ bookId, title, fileUrl, allowDownload, initialPage, loggedIn, initialFavorite }: Props) {
  const [numPages, setNumPages] = useState<number>(0);
  const [page, setPage] = useState<number>(initialPage || 1);
  const [scale, setScale] = useState<number>(1);

  const file = useMemo(() => ({ url: fileUrl }), [fileUrl]);

  // استرجاع آخر صفحة محلياً للزائر، أو من الحساب للمستخدم المسجّل.
  useEffect(() => {
    if (loggedIn) return;
    const saved = Number(window.localStorage.getItem(`kodamin-reading-${bookId}`));
    if (saved > 0) setPage(saved);
  }, [bookId, loggedIn]);

  useEffect(() => {
    if (!numPages) return;
    if (!loggedIn) {
      window.localStorage.setItem(`kodamin-reading-${bookId}`, String(page));
      return;
    }
    const t = setTimeout(() => saveLastPage(bookId, page), 600);
    return () => clearTimeout(t);
  }, [page, bookId, loggedIn, numPages]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href={`/library/${bookId}`} className="text-sm text-indigo-700 hover:underline">← العودة إلى تفاصيل الكتاب</Link>
          <h1 className="text-xl font-bold">{title}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <button onClick={() => setScale((s) => Math.max(0.5, +(s - 0.1).toFixed(2)))} className="rounded-lg border bg-white px-3 py-1.5">−</button>
          <span className="w-14 text-center">{Math.round(scale * 100)}%</span>
          <button onClick={() => setScale((s) => Math.min(2.5, +(s + 0.1).toFixed(2)))} className="rounded-lg border bg-white px-3 py-1.5">+</button>
          {allowDownload ? (
            <a href={fileUrl} download className="rounded-lg bg-indigo-700 px-4 py-1.5 text-white">تحميل</a>
          ) : (
            <span className="text-xs text-stone-500">التحميل غير مسموح</span>
          )}
          <FavoriteButton bookId={bookId} initial={initialFavorite} loggedIn={loggedIn} />
        </div>
      </div>

      <div className="flex justify-center rounded-2xl bg-stone-200 p-4 min-h-[70vh]">
        <Document
          file={file}
          onLoadSuccess={({ numPages: n }) => {
            setNumPages(n);
            setPage((p) => Math.min(Math.max(1, p), n));
          }}
          loading={<p className="p-10 text-stone-600">جارٍ تحميل الكتاب…</p>}
          error={<p className="p-10 text-rose-600">تعذّر فتح الملف.</p>}
        >
          <Page pageNumber={page} scale={scale} renderTextLayer renderAnnotationLayer />
        </Document>
      </div>

      <div className="flex items-center justify-center gap-4">
        <button
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
          className="rounded-xl border bg-white px-5 py-2 disabled:opacity-40"
        >
          السابق
        </button>
        <span className="text-sm">
          صفحة {page} من {numPages || "…"}
        </span>
        <button
          disabled={!numPages || page >= numPages}
          onClick={() => setPage((p) => p + 1)}
          className="rounded-xl border bg-white px-5 py-2 disabled:opacity-40"
        >
          التالي
        </button>
      </div>
    </div>
  );
}
