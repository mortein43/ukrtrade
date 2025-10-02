const express = require("express");
const router = express.Router();
const { getSitemapXml } = require("../controllers/sitemapController");

const cache = {
  xml: null,
  timestamp: null,
};

router.get("/sitemap.xml", async (req, res) => {
  try {
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;

    if (cache.xml && now - cache.timestamp < oneDay) {
      res.header("Content-Type", "application/xml");
      return res.send(cache.xml);
    }

    const xml = await getSitemapXml();
    cache.xml = xml;
    cache.timestamp = now;

    res.header("Content-Type", "application/xml");
    res.send(xml);
  } catch (err) {
    console.error("Помилка при генерації sitemap.xml", err);
    res.status(500).send("Помилка");
  }
});

module.exports = router;
