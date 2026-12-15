import { notFound } from "next/navigation";
import { getBook, getCategories, getCoverUrl } from "@/lib/books";
import { updateBook } from "@/app/admin/actions";
import BookForm from "@/components/BookForm";
import ConfirmDelete from "@/components/ConfirmDelete";
import Image from "next/image";

export default async function EditBookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [book, categories] = await Promise.all([getBook(id), getCategories()]);
  if (!book) notFound();
  const cover = await getCoverUrl(book.cover_path);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">تعديل: {book.title}</h1>
        <ConfirmDelete id={book.id} redirectAfter />
      </div>
      {cover && (
        <div className="relative h-40 w-28 overflow-hidden rounded-xl shadow">
          <Image src={cover} alt="الغلاف الحالي" fill sizes="112px" className="object-cover" />
        </div>
      )}
      <BookForm
        action={updateBook.bind(null, book.id)}
        categories={categories}
        requirePdf={false}
        initial={{
          title: book.title,
          author: book.author,
          description: book.description,
          category_slug: book.category_slug,
          language: book.language,
          level: book.level,
          allow_download: book.allow_download,
          is_visible: book.is_visible,
        }}
      />
    </div>
  );
}
