export async function apiGetCategories() {
  const response = await fetch("/api/admin/categories");
  if (!response.ok) throw new Error("Не вдалося отримати категорії");
  return await response.json();
}

export async function apiCreateCategory(data) {
  const response = await fetch("/api/admin/categories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Не вдалося створити категорію");
  return await response.json();
}

export async function apiUpdateCategory(id, data) {
  const response = await fetch(`/api/admin/categories/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Не вдалося оновити категорію");
  return await response.json();
}

export async function apiDeleteCategory(id) {
  const response = await fetch(`/api/admin/categories/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Не вдалося видалити категорію");
  return await response.json();
}
