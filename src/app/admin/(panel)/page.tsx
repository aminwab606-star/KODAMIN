import Link from "next/link";
import { getBooks, getCategories } from "@/lib/books";
import { toggleVisibility } from "@/app/admin/actions";
import ConfirmDelete from "@/components/ConfirmDelete";

export default async function AdminBooksPage() {
  const [books, categories] = await Promise.all([getBooks({ sort: "newest" }), getCategories()]);
  const names = new Map(categories.map((c) => [c.slug, c.name]));

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">كتب المكتبة ({books.length})</h1>
        <Link href="/admin/books/new" className="rounded-xl bg-indigo-700 px-5 py-2 font-semibold text-white">+ كتاب جديد</Link>
      </div>

      {books.length === 0 ? (
        <p className="rounded-2xl border border-dashed p-10 text-center text-stone-500">لا توجد كتب بعد.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-stone-100 text-right">
              <tr>
                <th className="p-3">العنوان</th>
                <th className="p-3">المؤلف</th>
                <th className="p-3">التصنيف</th>
                <th className="p-3">التاريخ</th>
                <th className="p-3">الظهور</th>
                <th className="p-3">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {books.map((b) => (
                <tr key={b.id} className="border-t border-stone-100">
                  <td className="p-3 font-medium">{b.title}</td>
                  <td className="p-3">{b.author}</td>
                  <td className="p-3">{names.get(b.category_slug)}</td>
                  <td className="p-3">{new Date(b.created_at).toLocaleDateString("ar-MA")}</td>
                  <td className="p-3">
                    <form action={toggleVisibility.bind(null, b.id, !b.is_visible)}>
                      <button className={`rounded-full px-3 py-1 text-xs ${b.is_visible ? "bg-emerald-100 text-emerald-800" : "bg-stone-200 text-stone-600"}`}>
                        {b.is_visible ? "ظاهر" : "مخفي"}
                      </button>
                    </form>
                  </td>
                  <td className="space-x-3 space-x-reverse p-3">
                    <Link href={`/admin/books/${b.id}`} className="text-indigo-700 hover:underline">تعديل</Link>
                    <ConfirmDelete id={b.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
