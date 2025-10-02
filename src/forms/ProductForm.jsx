import { useEffect, useState, useCallback } from "react";
import { getTranslatedCategories } from "../services/categoryService";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

export default function ProductForm({
  initialData = null,
  onSubmit,
  onDelete,
  onCancel,
}) {
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("0");
  const [translations, setTranslations] = useState({
    uk: { title: "", description: "", short_description: "", properties: [] },
    en: { title: "", description: "", short_description: "", properties: [] },
    ro: { title: "", description: "", short_description: "", properties: [] },
  });
  const [categories, setCategories] = useState([]);
  const [images, setImages] = useState([]);

  const resetForm = useCallback(() => {
    setImages((prev) => {
      prev
        .filter((i) => i.isNew)
        .forEach((img) => URL.revokeObjectURL(img.previewUrl));
      return [];
    });

    setSlug("");
    setCategoryId("");
    setPrice("");
    setTranslations({
      uk: { title: "", description: "", short_description: "", properties: [] },
      en: { title: "", description: "", short_description: "", properties: [] },
      ro: { title: "", description: "", short_description: "", properties: [] },
    });
  }, []);

  const cleanupImages = useCallback((imgs) => {
    imgs
      .filter((i) => i.isNew)
      .forEach((img) => URL.revokeObjectURL(img.previewUrl));
  }, []);

  const onDragEnd = (result) => {
    if (!result.destination) return;
    setImages((prev) => {
      const arr = Array.from(prev);
      const [moved] = arr.splice(result.source.index, 1);
      arr.splice(result.destination.index, 0, moved);
      return arr;
    });
  };

  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await getTranslatedCategories();
        setCategories(data);
      } catch (err) {
        console.error("Помилка при завантаженні категорій:", err);
      }
    }

    loadCategories();
  }, []);

  useEffect(() => {
    return () => {
      images
        .filter((i) => i.isNew)
        .forEach((img) => URL.revokeObjectURL(img.previewUrl));
    };
  }, [images]);

  useEffect(() => {
    if (initialData) {
      setSlug(initialData.slug || "");
      setCategoryId(initialData.category_id || "");
      setPrice(initialData.price || "");
      setTranslations(() => {
        const initial = {};
        for (const lang of ["uk", "en", "ro"]) {
          const t = initialData.translations?.[lang] || {};
          initial[lang] = {
            title: t.title || "",
            description: t.description || "",
            short_description: t.short_description || "",
            properties: objectToArray(t.properties || {}),
          };
        }
        return initial;
      });

      const imageUrls = Array.isArray(initialData.images)
        ? initialData.images
        : [];

      const oldImgs = imageUrls.map((url) => ({
        previewUrl: `${url}`,
        file: null,
        isNew: false,
        originalUrl: url,
      }));
      setImages(oldImgs);
    } else {
      resetForm();
    }
  }, [initialData, resetForm]);

  useEffect(() => {
    return () =>
      images
        .filter((i) => i.isNew)
        .forEach((img) => URL.revokeObjectURL(img.previewUrl));
  }, [images]);

  const objectToArray = (obj) =>
    Object.entries(obj).map(([key, value]) => ({ key, value }));

  const arrayToObject = (arr) =>
    Object.fromEntries(
      arr
        .filter((item) => item.key?.trim() && item.value?.trim())
        .map((item) => [item.key.trim(), item.value.trim()])
    );

  const handleLangChange = (lang, field, value) => {
    setTranslations((prev) => ({
      ...prev,
      [lang]: {
        ...prev[lang],
        [field]: value,
      },
    }));
  };

  const handlePropertyChange = (lang, index, field, value) => {
    setTranslations((prev) => {
      const updatedProps = [...prev[lang].properties];
      updatedProps[index][field] = value;
      return {
        ...prev,
        [lang]: {
          ...prev[lang],
          properties: updatedProps,
        },
      };
    });
  };

  const addProperty = (lang) => {
    setTranslations((prev) => ({
      ...prev,
      [lang]: {
        ...prev[lang],
        properties: [...prev[lang].properties, { key: "", value: "" }],
      },
    }));
  };

  const removeProperty = (lang, index) => {
    setTranslations((prev) => {
      const updated = [...prev[lang].properties];
      updated.splice(index, 1);
      return {
        ...prev,
        [lang]: {
          ...prev[lang],
          properties: updated,
        },
      };
    });
  };

  const handleFilesChange = (e) => {
    const newFiles = Array.from(e.target.files).map((file) => ({
      previewUrl: URL.createObjectURL(file),
      file,
      isNew: true,
    }));
    setImages((prev) => [...prev, ...newFiles]);
  };

  const deleteImage = (idx) => {
    setImages((prev) => {
      const clone = [...prev];
      const [removed] = clone.splice(idx, 1);
      if (removed.isNew) {
        URL.revokeObjectURL(removed.previewUrl);
      }
      return clone;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanedTranslations = {};
    ["uk", "en", "ro"].forEach((lang) => {
      const t = translations[lang];
      cleanedTranslations[lang] = {
        title: t.title,
        description: t.description,
        short_description: t.short_description,
        properties: arrayToObject(t.properties),
      };
    });

    const fd = new FormData();
    fd.append("slug", slug);
    fd.append("category_id", categoryId);
    fd.append("price", price);
    fd.append("translations", JSON.stringify(cleanedTranslations));

    images
      .filter((img) => img.isNew)
      .forEach((img) => fd.append("images", img.file));

    const keptImages = images
      .filter((img) => !img.isNew)
      .map((img) => {
        const url = img.url || img.image_url || img.originalUrl;
        if (!url) return null;
        return url.startsWith("/") ? url : `/${url}`;
      })
      .filter(Boolean);

    fd.append("keptImages", JSON.stringify(keptImages));

    const orderedUrls = images
      .map((img) => {
        const url = img.originalUrl || img.url || img.image_url;
        return url ? (url.startsWith("/") ? url : `/${url}`) : null;
      })
      .filter(Boolean);

    fd.append("ordered", JSON.stringify(orderedUrls));

    await onSubmit(fd);

    if (!initialData) {
      cleanupImages(images);
      resetForm();
    }
  };

  return (
    <form
      className="border p-4 bg-gray-300 rounded-md space-y-4 w-full"
      onSubmit={handleSubmit}
    >
      <button type="button" onClick={resetForm}>
        Очистити форму
      </button>
      <div>
        <label className="block">Slug</label>
        <input
          type="text"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="border p-2 w-full"
          required
        />
      </div>
      <div>
        <label className="block">Категорія</label>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="border p-2 w-full"
        >
          <option value="">--Виберіть категорію--</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.translations.uk?.name || cat.slug}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block">Ціна</label>
        <input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="border p-2 w-full"
        />
      </div>
      <div>
        <label className="block">Зображення (можна кілька)</label>
        <input
          type="file"
          name="images"
          accept="image/webp,image/jpeg,image/jpg"
          multiple
          onChange={handleFilesChange}
          className="border p-2 w-full"
          required={!initialData}
        />
        {images.length > 0 && (
          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="images" direction="horizontal">
              {(provided) => (
                <div
                  className="flex flex-wrap gap-2 mt-2"
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                >
                  {images.map((img, index) => (
                    <Draggable
                      key={index}
                      draggableId={`${index}`}
                      index={index}
                    >
                      {(prov) => (
                        <div
                          ref={prov.innerRef}
                          {...prov.draggableProps}
                          {...prov.dragHandleProps}
                          className="relative"
                        >
                          <img
                            src={img.previewUrl}
                            alt={`preview-${index}`}
                            className="w-24 h-24 object-cover rounded border"
                          />
                          <button
                            type="button"
                            onClick={() => deleteImage(index)}
                            className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center"
                            title="Видалити"
                          >
                            ×
                          </button>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        )}
      </div>

      {["uk", "en", "ro"].map((lang) => (
        <div key={lang}>
          <h4 className="font-bold">{lang.toUpperCase()}</h4>
          <div>
            <label className="block">Назва</label>
            <input
              type="text"
              value={translations[lang]?.title || ""}
              onChange={(e) => handleLangChange(lang, "title", e.target.value)}
              className="border p-2 w-full"
              required
            />
          </div>
          <div>
            <label className="block">Опис</label>
            <textarea
              type="text"
              value={translations[lang]?.description || ""}
              onChange={(e) =>
                handleLangChange(lang, "description", e.target.value)
              }
              className="border p-2 w-full"
              required
            />
          </div>
          <div>
            <label className="block">Короткий опис</label>
            <textarea
              type="text"
              value={translations[lang]?.short_description || ""}
              onChange={(e) =>
                handleLangChange(lang, "short_description", e.target.value)
              }
              className="border p-2 w-full"
            />
          </div>

          <div>
            <label className="block font-semibold">Властивості</label>
            {translations[lang].properties.map((prop, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Властивість"
                  value={prop.key}
                  onChange={(e) =>
                    handlePropertyChange(lang, index, "key", e.target.value)
                  }
                  className="border p-1 w-1/3"
                />
                <input
                  type="text"
                  placeholder="Значення"
                  value={prop.value}
                  onChange={(e) =>
                    handlePropertyChange(lang, index, "value", e.target.value)
                  }
                  className="border p-1 w-2/3"
                />
                <button
                  type="button"
                  onClick={() => removeProperty(lang, index)}
                  className="text-red-600 font-bold"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addProperty(lang)}
              className="text-blue-600 mt-1"
            >
              + Додати властивість
            </button>
          </div>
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
            className="bg-red-600 text-white px-4 py-2 rounded"
            onClick={() => onDelete(initialData.id)}
          >
            🗑 Видалити
          </button>
        )}
        {initialData && onCancel && (
          <button
            type="button"
            className="bg-gray-400 text-black px-4 py-2 rounded"
            onClick={onCancel}
          >
            Скасувати
          </button>
        )}
      </div>
    </form>
  );
}
