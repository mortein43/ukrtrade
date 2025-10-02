const Product = require("../models/ProductModel");
const fs = require("fs/promises");
const path = require("path");
const sharp = require("sharp");
const { v4: uuidv4 } = require("uuid");

const getProducts = async (req, res) => {
  try {
    const lang = req.query.lang || "en";
    const products = await Product.getAllProducts(lang);
    res.json(products);
  } catch (error) {
    console.error("Помилка при отриманні товарів:", error);
    res.status(500).json({ error: "Не вдалося отримати товари" });
  }
};

const getAdminProducts = async (req, res) => {
  try {
    const products = await Product.getAllProductsWithTranslations();
    res.json(products);
  } catch (err) {
    console.error("Помилка при отриманні продуктів для адмінки:", err);
    res.status(500).json({ error: "Не вдалося отримати продукти для адмінки" });
  }
};

const createProduct = async (req, res) => {
  try {
    const {
      slug,
      category_id,
      price,
      translations: translationsRaw,
    } = req.body;

    const translations = JSON.parse(translationsRaw);

    if (!req.files || req.files.length === 0) {
      return res
        .status(400)
        .json({ error: "Потрібно завантажити хоча б одне зображення" });
    }

    const convertedImageUrls = [];
    const thumbImageUrls = [];

    for (const file of req.files) {
      const inputPath = file.path;
      const baseName = file.filename.replace(/\.(jpg|jpeg|png)$/, "");
      const outputWebpPath = path.join(file.destination, baseName + ".webp");
      const outputThumbPath = path.join(
        file.destination,
        baseName + "-thumb.webp"
      );

      await sharp(inputPath)
        .resize({ width: 800, withoutEnlargement: true })
        .webp({ quality: 75 })
        .toFile(outputWebpPath);

      await sharp(inputPath)
        .resize(214, 214, { fit: "cover", position: "center" })
        .webp({ quality: 80 })
        .toFile(outputThumbPath);
      await fs.unlink(inputPath);

      convertedImageUrls.push(`/uploads/${slug}/${baseName}.webp`);
      thumbImageUrls.push(`/uploads/${slug}/${baseName}-thumb.webp`);
    }

    console.log(
      "Image URLS із productController.js, функція createProduct:",
      convertedImageUrls
    );

    const newProductId = uuidv4();

    const newProduct = await Product.createProduct({
      id: newProductId,
      slug,
      price,
      category_id,
    });

    await Product.addTranslations(newProduct.id, translations);

    await Product.addProductImages(newProduct.id, convertedImageUrls);

    res.status(201).json(newProduct);
  } catch (error) {
    console.error("Помилка при створенні продукту:", error);
    res.status(500).json({ error: "Не вдалося створити продукт" });
  }
};

const getProductById = async (req, res) => {
  const { id } = req.params;
  const lang = req.query.lang || "en";

  try {
    const product = await Product.getProductById(id, lang);
    if (!product) return res.status(404).json({ error: "Товар не знайдено" });

    return res.redirect(301, `/api/products/slug/${product.slug}?lang=${lang}`);
  } catch (error) {
    console.error("Помилка при отриманні товару:", error);
    res.status(500).json({ error: "Не вдалося отримати товар" });
  }
};

const updateProduct = async (req, res) => {
  const { id } = req.params;

  try {
    const {
      slug,
      category_id,
      price,
      translations: translationsRaw,
    } = req.body;

    const translations = JSON.parse(translationsRaw || "{}");
    const orderedRaw = req.body.ordered;

    const newImageUrls = [];
    const thumbImageUrls = [];

    for (const file of req.files || []) {
      const inputPath = file.path;
      const baseName = file.filename.replace(/\.(jpg|jpeg|png)$/, "");
      const outputWebpPath = path.join(file.destination, baseName + ".webp");
      const outputThumbPath = path.join(
        file.destination,
        baseName + "-thumb.webp"
      );

      await sharp(inputPath)
        .resize({ width: 800, withoutEnlargement: true })
        .webp({ quality: 75 })
        .toFile(outputWebpPath);

      await sharp(inputPath)
        .resize(214, 214, { fit: "cover", position: "center" })
        .webp({ quality: 80 })
        .toFile(outputThumbPath);

      await fs.unlink(inputPath);

      newImageUrls.push(`/uploads/${slug}/${baseName}.webp`);
      thumbImageUrls.push(`/uploads/${slug}/${baseName}-thumb.webp`);
    }

    const finalImages = JSON.parse(orderedRaw || "[]");

    console.log("New image URLs:", newImageUrls);
    console.log("Final images (kept + new):", finalImages);
    const deleted = await Product.updateProduct(id, {
      slug,
      price,
      category_id,
      translations,
      finalImages,
      newImages: newImageUrls,
    });

    await Promise.all(
      deleted.map(async (url) => {
        try {
          const rel = url.replace(/^\/+/, "");
          const abs = path.resolve(__dirname, "..", rel);
          await fs.unlink(abs);
        } catch (e) {
          console.warn("Не вдалося видалити файл:", url, e.message);
        }
      })
    );

    res.json({ message: "Товар успішно оновлено" });
  } catch (err) {
    console.error("Помилка при оновленні товару:", err);
    res.status(400).json({ error: err.message });
  }
};

const deleteProduct = async (req, res) => {
  const { id } = req.params;
  try {
    await Product.deleteProduct(id);
    res.json({ message: "Товар успішно видалено" });
  } catch (error) {
    console.error("Помилка при видаленні товару:", error);
    res.status(500).json({ error: "Не вдалося видалити товар" });
  }
};

const getProductBySlug = async (req, res) => {
  const { slug } = req.params;
  const lang = req.query.lang || "en";

  try {
    const product = await Product.getProductBySlug(slug, lang);
    if (!product) {
      return res.status(404).json({ error: "Товар не знайдено" });
    }
    res.json(product);
  } catch (error) {
    console.error("Помилка при отриманні товару за slug:", error);
    res.status(500).json({ error: "Не вдалося отримати товар" });
  }
};

module.exports = {
  getProducts,
  createProduct,
  getProductById,
  deleteProduct,
  getAdminProducts,
  getProductBySlug,
  updateProduct,
};
