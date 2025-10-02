export async function apiCreateProduct(data) {
  const response = await fetch("/api/admin/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Не вдалося створити продукт");
  return await response.json();
}

export async function apiCreateProductWithFiles(formData) {
  const response = await fetch("/api/admin/products", {
    method: "POST",
    body: formData,
  });
  if (!response.ok) throw new Error("Не вдалося створити продукт");
  return await response.json();
}

export async function apiGetProducts() {
  const response = await fetch("/api/admin/products");
  if (!response.ok) throw new Error("Не вдалося отримати продукти");
  return await response.json();
}

export async function apiUpdateProduct(id, data) {
  const response = await fetch(`/api/admin/products/${id}`, {
    method: "PUT",
    body: data,
  });
  if (!response.ok) throw new Error("Не вдалося оновити продукт");
  return await response.json();
}

export async function apiDeleteProduct(id) {
  const response = await fetch(`/api/admin/products/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Не вдалося вдалити продукт");
  return await response.json();
}
