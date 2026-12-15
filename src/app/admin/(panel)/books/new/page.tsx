import { getCategories } from "@/lib/books";
import { createBook } from "@/app/admin/actions";
import BookForm from "@/components/BookForm";

export default async function NewBookPage() {
  const categories = await getCategories();
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">إضافة كتاب جديد</h1>
      <BookForm action={createBook} categories={categories} requirePdf />
    </div>
  );
}
