const express = require("express");
const router = express.Router();
const {
  registerUser,
  loginUser,
  updateUserRole,
  deleteUser,
  addFavorite,
  removeFavorite,
  getFavorites,
} = require("../controllers/userController");
const protect = require("../middlewares/auth");
const checkRole = require("../middlewares/checkRole");
const upload = require("../middlewares/upload");

router.post("/register", upload.single("image"), registerUser);
router.post("/login", loginUser);
router.put("/:id/role", protect, checkRole("admin"), updateUserRole);
router.delete("/:id", protect, deleteUser);

router.get("/favorites", protect, getFavorites);
router.post("/favorites/:productId", protect, addFavorite);
router.delete("/favorites/:productId", protect, removeFavorite);

module.exports = router;
