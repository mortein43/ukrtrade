const db = require("../db");

const getAllCategories = async (lang) => {
  const result = await db.query(
    `SELECT c.id, c.slug, ct.name AS category_name 
    FROM category c 
    JOIN category_translations ct ON ct.category_id = c.id
    WHERE ct.lang = $1
    ORDER BY ct.name`,
    [lang]
  );
  return result.rows;
};

const createCategory = async ({ category_name }) => {
  const result = await db.query(
    "INSERT INTO category (category_name) VALUES ($1) RETURNING *",
    [category_name]
  );
  return result.rows[0];
};

module.exports = {
  getAllCategories,
  createCategory,
};
