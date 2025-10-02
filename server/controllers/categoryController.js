const Category = require("../models/CategoryModel");

const getCategories = async (req, res) => {
  const lang = req.query.lang || "en";

  try {
    const categories = await Category.getAllCategories(lang);
    res.json(categories);
  } catch (error) {
    console.error("Помилка при отриманні категорій:", error);
    res.status(500).json({ error: "Не вдалося отримати категорії" });
  }
};

const createCategory = async (req, res) => {
  try {
    const { category_name } = req.body;

    const newCategory = await Category.createCategory({ category_name });
    res.status(201).json(newCategory);
  } catch (error) {
    console.error("Помилка при створенні категорії:", error);
    res.status(500).json({ error: "Не вдалося створити категорію" });
  }
};

module.exports = {
  getCategories,
  createCategory,
};
