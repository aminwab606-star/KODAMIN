import { notFound } from "next/navigation";
import { getBook, getSignedPdfUrl, getUserBookState } from "@/lib/books";
import PdfReader from "@/components/PdfReader";

export default async function ReadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const book = await getBook(id);
  if (!book || !book.is_visible) notFound();

  const [pdfUrl, state] = await Promise.all([
    getSignedPdfUrl(book.pdf_path, 3600),
    getUserBookState(book.id),
  ]);
  if (!pdfUrl) notFound();

  return (
    <PdfReader
      bookId={book.id}
      title={book.title}
      fileUrl={pdfUrl}
      allowDownload={book.allow_download}
      initialPage={state.lastPage}
      loggedIn={!!state.user}
      initialFavorite={state.isFavorite}
    />
  );
}
