import { redirect } from "next/navigation";
import AdminLibraryManager from "@/components/AdminLibraryManager";
import { getBooks, getCategories } from "@/lib/books";
import { requireAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { user, isAdmin } = await requireAdmin();
  if (!user) redirect("/admin/login");
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-rose-200 bg-white p-8 text-center">
        <h1 className="text-2xl font-bold text-rose-700">ليس لديك إذن للدخول</h1>
        <p className="mt-3 text-stone-600">هذا القسم مخصص لمسؤول مكتبة KODAMIN فقط.</p>
      </div>
    );
  }

  const [books, categories] = await Promise.all([
    getBooks({ sort: "newest" }),
    getCategories(),
  ]);

  return <AdminLibraryManager initialBooks={books} initialCategories={categories} />;
}
