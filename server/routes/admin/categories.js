const express = require("express");
const router = express.Router();
const db = require("../../db");
const { v4: uuidv4 } = require("uuid");

router.get("/", async (req, res) => {
  const client = await db.connect();
  try {
    const result = await client.query(`
      SELECT 
        c.id,
        c.slug,
        jsonb_object_agg(t.lang, jsonb_build_object('name', t.name)) as translations
      FROM category c
      LEFT JOIN category_translations t ON c.id = t.category_id
      GROUP BY c.id
      ORDER BY c.slug
      `);

    res.json(result.rows);
  } catch (err) {
    console.error("Помилка при отриманні категорії:", err);
    res
      .status(500)
      .jcon({ message: "Помилка сервера при отриманні категорій" });
  } finally {
    client.release();
  }
});

router.post("/", async (req, res) => {
  const { slug, translations } = req.body;

  if (
    !slug ||
    !translations ||
    !translations.uk?.name ||
    !translations.en?.name ||
    !translations.ro?.name
  ) {
    return res.status(400).json({ message: "Неповні дані" });
  }

  const client = await db.connect();
  try {
    await client.query("BEGIN");

    const categoryId = uuidv4();
    await client.query(`INSERT INTO category (id, slug) VALUES ($1, $2)`, [
      categoryId,
      slug,
    ]);

    const insertTranlation = `INSERT INTO category_translations (id, category_id, lang, name) VALUES ($1, $2, $3, $4)`;

    for (const lang of Object.keys(translations)) {
      await client.query(insertTranlation, [
        uuidv4(),
        categoryId,
        lang,
        translations[lang].name,
      ]);
    }

    await client.query("COMMIT");

    res.status(201).json({ id: categoryId, slug, translations });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Помилка при створенні категорії:", err);
    res.status(500).json({ message: "Серверна помилка" });
  } finally {
    client.release();
  }
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  const client = await db.connect();

  try {
    await client.query("BEGIN");

    await client.query(
      `DELETE FROM category_translations WHERE category_id = $1`,
      [id]
    );
    await client.query(`DELETE FROM category WHERE id = $1`, [id]);

    await client.query("COMMIT");

    res.status(200).json({ message: "Категорію видалено" });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Помилка при видаленні категорії", err);
    res.status(500).json({ message: "Серверна помилка" });
  } finally {
    client.release();
  }
});
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { slug, translations } = req.body;

  if (
    !slug ||
    !translations?.uk?.name ||
    !translations?.en?.name ||
    !translations?.ro?.name
  ) {
    return res.status(400).json({ message: "Неповні дані" });
  }
  const client = await db.connect();
  try {
    await client.query("BEGIN");

    await client.query(`UPDATE category SET slug = $1 WHERE id = $2`, [
      slug,
      id,
    ]);

    for (const lang of Object.keys(translations)) {
      await client.query(
        `
        INSERT INTO category_translations (id, category_id, lang, name)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (category_id, lang) DO UPDATE
        SET name = EXCLUDED.name
        `,
        [uuidv4(), id, lang, translations[lang].name]
      );
    }

    await client.query("COMMIT");

    res.status(200).json({ message: "Категорію оновлено" });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Помилка при оновленні категорії:", err);
    res.status(500).json({ message: "Серверна помилка" });
  } finally {
    client.release();
  }
});

module.exports = router;
