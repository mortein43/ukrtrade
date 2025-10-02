import { useEffect, useState, lazy, Suspense } from "react";
import {
  getTranslatedProducts,
  updateProduct,
  deleteProduct,
  createProductWithFiles,
} from "../../../services/productService";
const ProductForm = lazy(() => import("../../../forms/ProductForm"));

export default function ProductPage() {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const data = await getTranslatedProducts();
      setProducts(data);
    } catch (err) {
      console.error(err);
      setError("Не вдалося завантажити продукти");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (formData) => {
    try {
      await createProductWithFiles(formData);
      setError("");
      await load();
    } catch (err) {
      setError(err.message || "Помилка при створенні продукту");
    }
  };

  const hadnleUpdate = async (formData) => {
    try {
      for (const [key, value] of formData.entries()) {
        console.log(`${key}: ${value}`);
      }
      await updateProduct(editingProduct.id, formData);
      setEditingProduct(null);
      await load();
    } catch (err) {
      setError(err.message || "Помилка при оновленні продукту");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Ви впевнені, що хочете видалити цей продукт?")) return;
    try {
      await deleteProduct(id);
      if (editingProduct?.id === id) setEditingProduct(null);
      await load();
    } catch (err) {
      setError("Помилка при видаленні продукту", err);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
    setError("");
  };

  return (
    <section>
      <h1 className="text-2xl font-bold mb-4">Продукти</h1>
      {error && <div className="text-red-600">{error}</div>}
      <div className="flex justify-between gap-4">
        <Suspense fallback={<div>Завантаження форми...</div>}>
          <ProductForm
            initialData={editingProduct}
            onSubmit={editingProduct ? hadnleUpdate : handleCreate}
            onDelete={editingProduct ? handleDelete : null}
            onCancel={editingProduct ? handleCancelEdit : null}
          />
        </Suspense>

        <ul className="mt-6 space-y-2 w-1/4">
          {products.map((p) => (
            <li
              key={p.id}
              className="border p-2 flex justify-between items-center"
            >
              <div>
                <strong>{p.translations?.uk?.title || "-"}</strong>
              </div>
              <button
                className="text-blue-600 hover:opacity-50"
                onClick={() => handleEdit(p)}
              >
                ✏️
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
