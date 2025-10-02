import { useState, useEffect } from "react";

const initialForm = {
  slug: "",
  translations: {
    uk: { name: "" },
    en: { name: "" },
    ro: { name: "" },
  },
};

export default function CategoryForm({
  initialData = null,
  onSubmit,
  onDelete,
  onCancel,
}) {
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    if (initialData) {
      setForm({
        slug: initialData.slug || "",
        translations: {
          uk: { name: initialData.translations?.uk?.name || "" },
          en: { name: initialData.translations?.en?.name || "" },
          ro: { name: initialData.translations?.ro?.name || "" },
        },
      });
    } else {
      setForm(initialForm);
    }
  }, [initialData]);

  const handleChange = (lang, value) => {
    setForm((prev) => ({
      ...prev,
      translations: {
        ...prev.translations,
        [lang]: { name: value },
      },
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
    setForm(initialForm);
  };

  return (
    <form
      className="space-y-4 border p-4 rounded-md bg-gray-300 w-full"
      onSubmit={handleSubmit}
    >
      <div>
        <label className="block font-medium">Slug</label>
        <input
          type="text"
          value={form.slug}
          onChange={(e) => setForm({ ...form, slug: e.target.value })}
          className="border p-2 w-full"
          required
        />
      </div>

      {["uk", "en", "ro"].map((lang) => (
        <div key={lang}>
          <label className="block font-medium">
            Назва ({lang.toUpperCase()})
          </label>
          <input
            type="text"
            value={form.translations?.[lang]?.name || ""}
            onChange={(e) => handleChange(lang, e.target.value)}
            className="border p-2 w-full"
            required
          />
        </div>
      ))}

      <div className="flex gap-2">
        <button
          type="submit"
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          {initialData ? "Оновити" : "Створити"}
        </button>

        {initialData && onDelete && (
          <button
            type="button"
            onClick={() => onDelete(initialData.id)}
            className="bg-red-600 text-white px-4 py-2 rounded"
          >
            🗑 Видалити
          </button>
        )}

        {initialData && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="bg-gray-300 text-black px-4 py-2 rounded"
          >
            Скасувати
          </button>
        )}
      </div>
    </form>
  );
}
