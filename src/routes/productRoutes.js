const express = require("express");
const router = express.Router();

const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

console.log(
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
);

const protect = require("../middlewares/auth");
const checkRole = require("../middlewares/checkRole");

// Rutas públicas: cualquiera puede ver productos
router.get("/", getAllProducts);
router.get("/:id", getProductById);

// Rutas protegidas: solo admin puede crear/editar/borrar productos
router.post("/", protect, checkRole("admin"), createProduct);
router.put("/:id", protect, checkRole("admin"), updateProduct);
router.delete("/:id", protect, checkRole("admin"), deleteProduct);

module.exports = router;
