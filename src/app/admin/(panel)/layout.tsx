import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/server";
import { SITE_NAME } from "@/lib/constants";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isAdmin, user } = await requireAdmin();
  if (!user) redirect("/admin/login");
  if (!isAdmin) redirect("/account/login?error=not-admin");

  return (
    <div className="grid gap-8 md:grid-cols-[200px_1fr]">
      <aside className="space-y-2 rounded-2xl bg-white p-4 shadow-sm">
        <p className="mb-3 font-bold">لوحة إدارة {SITE_NAME}</p>
        <Link href="/admin" className="block rounded-lg px-3 py-2 hover:bg-stone-100">الكتب</Link>
        <Link href="/admin/books/new" className="block rounded-lg px-3 py-2 hover:bg-stone-100">إضافة كتاب</Link>
        <Link href="/admin/categories" className="block rounded-lg px-3 py-2 hover:bg-stone-100">التصنيفات</Link>
        <Link href="/library" className="block rounded-lg px-3 py-2 text-indigo-700 hover:bg-stone-100">عرض المكتبة</Link>
      </aside>
      <div>{children}</div>
    </div>
  );
}
