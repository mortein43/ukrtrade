const express = require("express");
const cors = require("cors");
const path = require("path");

require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;
const contactRoutes = require("./routes/contactRoutes");
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const contactForm = require("./routes/contact");
const uploaderRouter = require("./routes/upload");
const loginRoute = require("./routes/admin/login");
const protectedRoutes = require("./routes/admin/protected");
const adminCategoryRoutes = require("./routes/admin/categories");
const adminProductRoutes = require("./routes/admin/products");
const sitemapRouter = require("./routes/sitemap");
const compression = require("compression");

app.use(cors());
app.use(express.json());
app.use(compression());

app.use("/", sitemapRouter);
app.use("/api", categoryRoutes);
app.use("/api", productRoutes);
app.use("/api", contactRoutes);
app.use("/api", contactForm);
app.use("/api", uploaderRouter);
app.use("/api/admin/categories", adminCategoryRoutes);
app.use("/api/admin/products", adminProductRoutes);
app.use("/api/admin", loginRoute);
app.use("/api/admin", protectedRoutes);

app.use("/images", express.static(path.join(__dirname, "public/images")));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use(express.static(path.join(__dirname, "..", "public_html")));

app.get("/test", (req, res) => {
  res.send("Test works!");
});

app.get(/^\/(?!api).*/, (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public_html", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Сервер запущено на порту ${PORT}`);
});
