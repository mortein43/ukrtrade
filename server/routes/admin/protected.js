const express = require("express");
const verifyToken = require("../../middleware/auth");

const router = express.Router();

router.get("/admin-data", verifyToken, (req, res) => {
  res.json({ message: "Це захищені дані для адміна" });
});

module.exports = router;
