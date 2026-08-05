const products = require("../models/Product");

// GET /api/products
const getAllProducts = async (req, res) => {
  try {
    const allProducts = await products.find();
    res.status(200).json(allProducts);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error al obtener los productos",
      error: error.message,
    });
  }
};

// GET /api/products/:id
const getProductById = async (req, res) => {
  const { id } = req.params;

  try {
    const product = await products.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }
    res.status(200).json(product);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error al obtener el producto", error: error.message });
  }
};

// POST /api/products
const createProduct = async (req, res) => {
  const { name, price, description } = req.body;

  try {
    const newProduct = await products.create({ name, price, description });
    res.status(201).json(newProduct);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error al crear el producto", error: error.message });
  }
};

// PUT /api/products/:id
const updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, price, description } = req.body;

  try {
    const updatedProduct = await products.findByIdAndUpdate(
      id,
      { name, price, description },
      { new: true, runValidators: true },
    );
    if (!updatedProduct) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }
    res.status(200).json(updatedProduct);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error al actualizar el producto",
      error: error.message,
    });
  }
};

// DELETE /api/products/:id
const deleteProduct = async (req, res) => {
  const { id } = req.params;

  try {
    const deletedProduct = await products.findByIdAndDelete(id);
    if (!deletedProduct) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }
    res.status(200).json({ message: "Producto eliminado exitosamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error al eliminar el producto",
      error: error.message,
    });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
