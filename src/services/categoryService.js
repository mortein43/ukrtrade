import {
  apiGetCategories,
  apiCreateCategory,
  apiUpdateCategory,
  apiDeleteCategory,
} from "../api/categoryApi";

export async function getTranslatedCategories() {
  const rawCategories = await apiGetCategories();

  return rawCategories.map((cat) => ({
    id: cat.id,
    slug: cat.slug,
    translations: {
      uk: { name: cat.translations?.uk?.name || "" },
      en: { name: cat.translations?.en?.name || "" },
      ro: { name: cat.translations?.ro?.name || "" },
    },
  }));
}

export async function createCategoryWithValidation(data) {
  if (
    !data.slug.trim() ||
    !data.translations?.uk?.name.trim() ||
    !data.translations?.en?.name.trim() ||
    !data.translations?.ro?.name.trim()
  ) {
    throw new Error(
      "Усі поля мають бути заповнені (slug, uk.name, en.name, ro.name)"
    );
  }
  return await apiCreateCategory(data);
}

export async function updateCategory(id, data) {
  if (!id) throw new Error("Не вказано ідентифікатор категорії для оновлення");
  return await apiUpdateCategory(id, data);
}

export async function deleteCategory(id) {
  if (!id) throw new Error("Не вказано ідентифікатор категорії для видалення");
  return await apiDeleteCategory(id);
}
