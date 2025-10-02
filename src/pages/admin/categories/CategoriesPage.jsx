import { useEffect, useState } from "react";
import {
  getTranslatedCategories,
  createCategoryWithValidation,
  updateCategory,
  deleteCategory,
} from "../../../services/categoryService";
import CategoryForm from "../../../forms/CategoryForm";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);

  const load = async () => {
    try {
      const data = await getTranslatedCategories();
      console.log("Категорії:", data);
      setCategories(data);
    } catch (err) {
      console.log(err);
      setError("Не вдалося завантажити категорії");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (formData) => {
    try {
      await createCategoryWithValidation(formData);
      await load();
      setError("");
    } catch (err) {
      setError(err.message || "Помилка при створенні");
    }
  };

  const handleUpdate = async (formData) => {
    try {
      await updateCategory(editingCategory.id, formData);
      setEditingCategory(null);
      await load();
    } catch (err) {
      console.error(err);
      setError("Помилка при оновленні");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Ви впевнені, що хочете видалити цю категорію?")) return;
    try {
      await deleteCategory(id);
      if (editingCategory?.id === id) {
        setEditingCategory(null);
      }
      await load();
    } catch (err) {
      console.error(err);
      setError("Помилка при видаленні");
    }
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
  };

  const handleCancelEdit = () => {
    setEditingCategory(null);
  };
  console.log("Перевірка:", categories);
  return (
    <section>
      <h1 className="text-2xl font-bold mb-4">Категорії</h1>
      {error && <div className="mt-4 text-red-600 font-semibold">{error}</div>}
      <div className="flex gap-4">
        <CategoryForm
          initialData={editingCategory}
          onSubmit={editingCategory ? handleUpdate : handleCreate}
          onDelete={editingCategory ? handleDelete : null}
          onCancel={editingCategory ? handleCancelEdit : null}
        />

        <ul className="mt-6 space-y-2 w-1/4">
          {categories.map((c) => (
            <li
              key={c.id}
              className="border p-2 flex justify-between items-center"
            >
              <div>
                <strong>{c.translations.uk?.name || "-"}</strong>
              </div>
              <div>
                <button
                  onClick={() => handleEdit(c)}
                  className="text-blue-600 hover:underline"
                >
                  ✏️
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
