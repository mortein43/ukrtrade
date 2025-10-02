const db = require("../db");
const fs = require("fs/promises");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const getAllProducts = async (lang = "en") => {
  const query = `
    SELECT
      p.id,
      p.slug,
      p.price,
      p.category_id,
      c.slug AS category_slug,
      pt.title,
      pt.short_description,
      pt.description,
      pt.properties,
      /* DISTINCT — ключ до вирішення */
      COALESCE(
        (
          SELECT array_agg(pi.image_url ORDER BY pi.position)
          FROM product_images pi
          WHERE pi.product_id = p.id
        ),
        ARRAY[]::text[]
      ) AS images
    FROM products p
    LEFT JOIN product_translations pt
      ON pt.product_id = p.id AND pt.lang = $1
    LEFT JOIN category c
      ON c.id = p.category_id;
  `;

  const { rows } = await db.query(query, [lang]);
  return rows;
};

const getAllProductsWithTranslations = async () => {
  const query = `
    SELECT 
      p.id,
      p.slug,
      p.price,
      p.category_id,
      COALESCE((
        SELECT array_agg(pi2.image_url ORDER BY pi2.position)
        FROM product_images pi2
        WHERE pi2.product_id = p.id
        GROUP BY pi2.product_id
      ), ARRAY[]::text[]) AS images,
      json_object_agg(pt.lang, json_build_object(
        'title', pt.title,
        'description', pt.description,
        'short_description', pt.short_description,
        'properties', pt.properties
      )) AS translations
    FROM products p
    LEFT JOIN product_translations pt ON pt.product_id = p.id
    GROUP BY p.id
  `;

  const { rows } = await db.query(query);
  return rows;
};

const createProduct = async ({
  id,
  slug,
  price,
  category_id,
  translations,
}) => {
  const productResult = await db.query(
    `INSERT INTO products (id, slug, price, category_id) 
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [id, slug, price, category_id]
  );

  const newProduct = productResult.rows[0];

  for (const lang in translations) {
    const { title, description, short_description, properties } =
      translations[lang];

    await db.query(
      `INSERT INTO product_translations
      (product_id, lang, title, description, short_description, properties)
      VALUES ($1, $2, $3, $4, $5, $6)`,
      [newProduct.id, lang, title, description, short_description, properties]
    );
  }
  return newProduct;
};

const getProductById = async (id, lang = "en") => {
  const query = `
    SELECT 
      p.id,
      p.slug,
      p.price,
      p.category_id,
      COALESCE(
        ARRAY_REMOVE(ARRAY_AGG(pi.image_url ORDER BY pi.position), NULL),
        ARRAY[]::text[]
      ) AS images,
      pt.title,
      pt.short_description,
      pt.description,
      pt.properties
    FROM products p
    LEFT JOIN product_translations pt 
      ON pt.product_id = p.id AND pt.lang = $1
    LEFT JOIN product_images pi 
      ON pi.product_id = p.id
    WHERE p.id = $2
    GROUP BY 
      p.id, p.slug, p.price, p.category_id,
      pt.title, pt.short_description, pt.description, pt.properties
  `;

  const { rows } = await db.query(query, [lang, id]);
  return rows[0];
};

const getProductImages = async (productId) => {
  const result = await db.query(
    `SELECT image_url FROM product_images WHERE product_id = $1 ORDER BY position ASC`,
    [productId]
  );
  return result.rows.map((row) => row.image_url);
};

const addProductImages = async (productId, imageUrls) => {
  if (imageUrls.length === 0) return [];

  const values = [];
  const placeholders = [];

  imageUrls.forEach((url, i) => {
    const id = uuidv4();
    const baseIndex = i * 4;

    placeholders.push(
      `($${baseIndex + 1}, $${baseIndex + 2}, $${baseIndex + 3}, $${
        baseIndex + 4
      })`
    );

    values.push(id); // $1, $5, ...
    values.push(productId); // $2, $6, ...
    values.push(url); // $3, $7, ...
    values.push(i + 1);
  });

  const query = `
    INSERT INTO product_images (id, product_id, image_url, position)
    VALUES ${placeholders.join(", ")}
    RETURNING *;
  `;

  const result = await db.query(query, values);
  return result.rows;
};

const addTranslations = async (productId, translations) => {
  const queryText = `
  INSERT INTO product_translations
    (id, product_id, lang, title, description, short_description, properties)
  VALUES
    ($1, $2, $3, $4, $5, $6, $7)
  `;

  for (const [lang, data] of Object.entries(translations)) {
    const { title, description, short_description, properties } = data;

    const translationId = uuidv4();

    await db.query(queryText, [
      translationId,
      productId,
      lang,
      title,
      description,
      short_description,
      JSON.stringify(properties),
    ]);
  }
};

const updateProduct = async (
  id,
  { slug, price, category_id, translations, finalImages = [], newImages = [] }
) => {
  const client = await db.connect();
  const deletedFiles = [];

  try {
    await client.query("BEGIN");

    const { rowCount } = await client.query(
      "SELECT 1 FROM products WHERE id = $1",
      [id]
    );
    if (!rowCount) throw new Error("Продукт не знайдено");

    await client.query(
      `UPDATE products
         SET slug        = COALESCE($1, slug),
             price       = COALESCE($2, price),
             category_id = COALESCE($3, category_id)
       WHERE id = $4`,
      [slug, price, category_id, id]
    );

    await client.query(
      "DELETE FROM product_translations WHERE product_id = $1",
      [id]
    );

    const insTr = `
      INSERT INTO product_translations
        (id, product_id, lang, title, description, short_description, properties)
      VALUES ($1, $2, $3, $4, $5, $6, $7)`;
    for (const [lang, t] of Object.entries(translations)) {
      const translationId = uuidv4();
      await client.query(insTr, [
        translationId,
        id,
        lang,
        t.title,
        t.description,
        t.short_description,
        JSON.stringify(t.properties),
      ]);
    }

    const { rows } = await client.query(
      `SELECT image_url FROM product_images WHERE product_id = $1`,
      [id]
    );
    const current = rows.map((r) => r.image_url);

    const norm = (u) => u.replace(/^\/+/, "");
    const currentN = current.map(norm);
    const finalN = finalImages.length ? finalImages.map(norm) : currentN;

    const toDelete = current.filter((u, i) => !finalN.includes(currentN[i]));
    if (toDelete.length) {
      deletedFiles.push(...toDelete);
      await client.query(
        `DELETE FROM product_images
         WHERE product_id = $1 AND image_url = ANY($2::text[])`,
        [id, toDelete]
      );
    }

    if (newImages.length) {
      const {
        rows: [{ max }],
      } = await client.query(
        `SELECT COALESCE(MAX(position),0) AS max FROM product_images
         WHERE product_id = $1`,
        [id]
      );
      let pos = max;
      const insImg = `INSERT INTO product_images (product_id, image_url, position)
         VALUES ($1,$2,$3)`;
      for (const url of newImages) {
        if (current.includes(url)) continue;
        pos += 1;
        console.log("INSERT image:", url);
        await client.query(insImg, [id, url, pos]);
      }
    }

    if (finalImages.length) {
      for (let i = 0; i < finalImages.length; i++) {
        const url = finalImages[i];
        await client.query(
          `UPDATE product_images
         SET position = $1
       WHERE product_id = $2 AND image_url = $3`,
          [i + 1, id, url]
        );
      }
    }

    await client.query("COMMIT");
    return deletedFiles;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

const deleteProduct = async (id) => {
  const client = await db.connect();
  let slug;

  try {
    await client.query("BEGIN");

    const { rows } = await client.query(
      "SELECT slug FROM products WHERE id = $1",
      [id]
    );
    if (rows.length === 0) {
      throw new Error("Продукт не знайдено");
    }
    slug = rows[0].slug;

    await client.query(`DELETE FROM product_images WHERE product_id = $1`, [
      id,
    ]);
    await client.query(
      `DELETE FROM product_translations WHERE product_id = $1`,
      [id]
    );
    await client.query(`DELETE FROM products WHERE id = $1`, [id]);

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }

  const uploadDir = path.join(__dirname, "..", "uploads", slug);
  try {
    await fs.rm(uploadDir, { recursive: true, force: true });
    console.log(`Папка ${uploadDir} успішно видалена`);
  } catch (error) {
    console.error(`Помилка при видаленні папки ${uploadDir}:`, error);
  }
};

const getProductBySlug = async (slug, lang = "en") => {
  const query = `
    SELECT
      p.id,
      p.slug,
      p.price,          
      p.category_id,
      c.slug AS category_slug,
      COALESCE(
        array_remove(array_agg(pi.image_url), NULL),
        ARRAY[]::text[]
      ) AS images,
      pt.title,
      pt.short_description,
      pt.description,
      pt.properties
    FROM products            p
    LEFT JOIN product_images pi ON pi.product_id = p.id
    LEFT JOIN product_translations pt
           ON pt.product_id = p.id AND pt.lang = $2
    LEFT JOIN category c ON c.id = p.category_id
    WHERE p.slug = $1
    GROUP BY
      p.id, p.slug, p.price, p.category_id,
      c.slug,
      pt.title, pt.short_description, pt.description, pt.properties;
  `;

  const { rows } = await db.query(query, [slug, lang]);
  return rows[0] || null;
};
const getAllProductsForSitemap = async () => {
  const query = `
    SELECT
      p.slug,
      c.slug AS category_slug
    FROM products p
    LEFT JOIN category c ON c.id = p.category_id
  `;
  const { rows } = await db.query(query);
  return rows;
};

module.exports = {
  getAllProducts,
  createProduct,
  getProductById,
  getProductImages,
  addProductImages,
  addTranslations,
  updateProduct,
  deleteProduct,
  getAllProductsWithTranslations,
  getProductBySlug,
  getAllProductsForSitemap,
};
