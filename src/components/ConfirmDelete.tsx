"use client";

import { deleteBook } from "@/app/admin/actions";

export default function ConfirmDelete({ id, redirectAfter = false }: { id: string; redirectAfter?: boolean }) {
  return (
    <form
      action={deleteBook.bind(null, id)}
      onSubmit={(e) => {
        if (!window.confirm("هل أنت متأكد من حذف هذا الكتاب نهائياً؟")) e.preventDefault();
      }}
      className="inline"
    >
      <button className={`text-rose-600 hover:underline ${redirectAfter ? "rounded-xl border border-rose-200 px-4 py-2" : ""}`}>
        حذف
      </button>
    </form>
  );
}
