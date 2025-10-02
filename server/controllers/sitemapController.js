const Product = require("../models/ProductModel");

const languages = [
  { code: "en", prefix: "" },
  { code: "uk", prefix: "/uk" },
  { code: "ro", prefix: "/ro" },
];

const getSitemapXml = async () => {
  const products = await Product.getAllProductsForSitemap();
  const baseUrl = "https://ukrtrade.eu";

  const staticUrls = [
    { loc: "/", changefreq: "weekly", priority: "1.0" },
    { loc: "/aboutus", changefreq: "monthly", priority: "0.8" },
    { loc: "/contact", changefreq: "monthly", priority: "0.8" },
  ];

  const productUrls = products.map((p) => ({
    loc: `/${p.category_slug}/${p.slug}`,
    changefreq: "weekly",
    priority: "0.9",
  }));

  const allUrls = [...staticUrls, ...productUrls];

  const urlEntries = [];

  for (const url of allUrls) {
    for (const lang of languages) {
      const loc = `${baseUrl}${lang.prefix}${url.loc}`;

      const alternateLinks = languages
        .map(
          (altLang) =>
            `<xhtml:link rel="alternate" hreflang="${altLang.code}" href="${baseUrl}${altLang.prefix}${url.loc}" />`
        )
        .join("\n    ");

      // x-default веде на EN-версію
      const xDefault = `<xhtml:link rel="alternate" hreflang="x-default" href="${baseUrl}${url.loc}" />`;

      urlEntries.push(
        `<url>
  <loc>${loc}</loc>
  ${alternateLinks}
  ${xDefault}
  <changefreq>${url.changefreq}</changefreq>
  <priority>${url.priority}</priority>
</url>`
      );
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries.join("\n")}
</urlset>`;

  return xml;
};

module.exports = { getSitemapXml };
