const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const cloudinary = require("../config/cloudinary");

// POST /api/users/register
const registerUser = async (req, res) => {
  const { username, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "El usuario ya existe" });
    }

    const imageUrl = req.file ? req.file.path : null;
    const imagePublicId = req.file ? req.file.filename : null;

    const newUser = new User({
      username,
      email,
      password,
      image: imageUrl,
      imagePublicId,
    });
    await newUser.save();

    // Generar token JWT
    const token = generateToken(newUser._id, newUser.role);

    res.status(201).json({
      message: "Usuario registrado exitosamente",
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
        image: newUser.image,
        imagePublicId: newUser.imagePublicId,
      },
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al registrar el usuario", error });
  }
};

// POST /api/users/login
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Verificar si el usuario existe
    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return res.status(400).json({ message: "Credenciales inválidas" });
    }

    // Verificar la contraseña
    const isMatch = await existingUser.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Credenciales inválidas" });
    }

    // Generar token JWT
    const token = generateToken(existingUser._id, existingUser.role);

    res.status(200).json({
      message: "Inicio de sesión exitoso",
      user: {
        id: existingUser._id,
        username: existingUser.username,
        email: existingUser.email,
        role: existingUser.role,
        image: existingUser.image,
        imagePublicId: existingUser.imagePublicId,
      },
      token,
    });
  } catch (error) {
    res.status(500).json({ message: "Error al iniciar sesión", error });
  }
};

// PUT /api/users/:id/role
const updateUserRole = async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  try {
    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({ message: "Rol inválido" });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    user.role = role;
    await user.save();

    res.status(200).json({
      message: "Rol del usuario actualizado exitosamente",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        image: user.image,
        imagePublicId: user.imagePublicId,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al actualizar el rol del usuario",
      error: error.message,
    });
  }
};

// DELETE /api/users/:id
const deleteUser = async (req, res) => {
  const { id } = req.params;
  const requester = req.user; // Usuario que realiza la solicitud

  const userToDelete = await User.findById(id);
  if (!userToDelete) {
    return res.status(404).json({ message: "Usuario no encontrado" });
  }

  const isSelf = requester.id === id;
  const isAdmin = requester.role === "admin";

  if (!isSelf && !isAdmin) {
    return res
      .status(403)
      .json({ message: "No tenés permisos para eliminar este usuario" });
  }

  if (userToDelete.imagePublicId) {
    await cloudinary.uploader.destroy(userToDelete.imagePublicId);
  }

  try {
    await User.findByIdAndDelete(id);
    res.status(200).json({ message: "Usuario eliminado exitosamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar el usuario", error });
  }
};

// POST /api/users/favorites/:productId
const addFavorite = async (req, res) => {
  const productId = req.params.productId;
  const userId = req.user.id;

  try {
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $addToSet: { favorites: productId } },
      { new: true },
    ).populate("favorites");

    if (!updatedUser) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    res
      .status(200)
      .json({
        message: "Producto agregado a favoritos",
        user: updatedUser,
        favorites: updatedUser.favorites,
      });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error al agregar producto a favoritos", error: error.message });
  }
};

// DELETE /api/users/favorites/:productId
const removeFavorite = async (req, res) => {
  const productId = req.params.productId;
  const userId = req.user.id;

  try {
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $pull: { favorites: productId } },
      { new: true },
    ).populate("favorites");
    
    if (!updatedUser) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    res.status(200).json({
      message: "Producto eliminado de favoritos",
      user: updatedUser,
      favorites: updatedUser.favorites,
    });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar producto de favoritos", error: error.message });
  }
};

// GET /api/users/favorites
const getFavorites = async (req, res) => {
  const userId = req.user.id;

  try {
    const user = await User.findById(userId).populate("favorites");
    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    res.status(200).json({
      message: "Favoritos obtenidos exitosamente",
      favorites: user.favorites,
    });
  } catch (error) {
    res.status(500).json({ message: "Error al obtener los favoritos", error: error.message });
  }
};

module.exports = { registerUser, loginUser, updateUserRole, deleteUser, addFavorite, removeFavorite, getFavorites };
