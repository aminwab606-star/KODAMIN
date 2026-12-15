import { getCategories } from "@/lib/books";
import CategoryForm from "@/components/CategoryForm";

export default async function CategoriesPage() {
  const categories = await getCategories();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">التصنيفات</h1>
      <ul className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <li key={c.id} className="rounded-full bg-white px-4 py-2 text-sm shadow-sm">{c.name}</li>
        ))}
      </ul>
      <CategoryForm />
    </div>
  );
}
