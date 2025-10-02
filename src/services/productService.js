import {
  apiGetProducts,
  apiDeleteProduct,
  apiUpdateProduct,
  apiCreateProductWithFiles,
} from "../api/productApi";

export async function createProductWithValidation(formData) {
  const requiredLangs = ["uk", "en", "ro"];

  const slug = formData.get("slug");
  const category_id = formData.get("category_id");
  const translationsRaw = formData.get("translations");
  const images = formData.getAll("images");

  if (!slug || !category_id) {
    throw new Error("Заповніть усі основні поля");
  }

  if (!images || images.length === 0) {
    throw new Error("Потрібно вказати хоча б одне зображення");
  }

  let translations;
  try {
    translations = JSON.parse(translationsRaw);
  } catch (err) {
    throw new Error(`Некоректний формат перекладів: ${err}`);
  }

  for (const lang of requiredLangs) {
    if (
      !translations?.[lang]?.title ||
      !translations?.[lang]?.description ||
      !translations?.[lang]?.short_description
    ) {
      throw new Error(`Неповні переклади для мови ${lang.toUpperCase()}`);
    }
  }

  return await apiCreateProductWithFiles(formData);
}

export async function createProductWithFiles(formData) {
  return await apiCreateProductWithFiles(formData);
}

export async function getTranslatedProducts() {
  const rawProducts = await apiGetProducts();

  return rawProducts.map((p) => ({
    id: p.id,
    slug: p.slug,
    category_id: p.category_id,
    price: p.price,
    properties: p.properties,
    translations: p.translations,
    images: p.images,
  }));
}

export async function updateProduct(id, data) {
  if (!id) throw new Error("Немає ID продукту");

  return await apiUpdateProduct(id, data);
}

export async function deleteProduct(id) {
  if (!id) throw new Error("Немає ID продукту для видалення");
  return await apiDeleteProduct(id);
}

export function getThumbnailUrl(imageUrl) {
  return imageUrl.replace(/(\.[^.]+)$/, "-thumb$1");
}
