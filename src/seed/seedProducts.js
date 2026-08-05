require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../models/Product");

const sampleProducts = [
  {
    name: "Teclado mecánico",
    price: 59.99,
    description: "Teclado mecánico switches azules",
  },
  {
    name: "Mouse inalámbrico",
    price: 25.5,
    description: "Mouse ergonómico con batería recargable",
  },
  {
    name: "Monitor 27 pulgadas",
    price: 249.99,
    description: "Monitor 4K con panel IPS",
  },
  {
    name: "Auriculares Bluetooth",
    price: 89.9,
    description: "Auriculares con cancelación de ruido",
  },
  {
    name: "Webcam Full HD",
    price: 45,
    description: "Webcam 1080p con micrófono integrado",
  },
];

const seedProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Conectado a MongoDB Atlas");

    await Product.deleteMany();
    console.log("🗑️  Productos anteriores eliminados");

    await Product.insertMany(sampleProducts);
    console.log(`🌱 ${sampleProducts.length} productos insertados`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Error al ejecutar el seeder:", error.message);
    process.exit(1);
  }
};

seedProducts();
