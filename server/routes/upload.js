const multer = require("multer");
const express = require("express");

const upload = multer({
  dest: "public/images/",
  limits: { fileSize: 5 * 1024 * 1024 },
});

const router = express.Router();

router.post("/upload", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Файл не завантажено" });
  }

  const imageUrl = `/images/${req.file.filename}`;
  res.json({ url: imageUrl });
});

module.exports = router;
