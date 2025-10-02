const express = require("express");
const router = express.Router();
const upload = require("../../middleware/upload");

const productController = require("../../controllers/productController");

router.get("/", productController.getAdminProducts);

router.post("/", upload.array("images"), productController.createProduct);

router.put("/:id", upload.array("images"), productController.updateProduct);

router.get("/:id", productController.getProductById);

router.delete("/:id", productController.deleteProduct);

module.exports = router;
