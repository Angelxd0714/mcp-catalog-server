// data/seed.ts
import Product from "../models/Product";

const products = [
  {
    name: "Laptop HP Pavilion",
    description: "Intel i7, 16GB RAM, 512GB SSD",
    price: 899.99,
    stock: 10,
    category: "Electrónica",
    image_url: "https://example.com/laptop.jpg",
  },
  {
    name: "Mouse Logitech MX Master",
    description: "Inalámbrico ergonómico de precisión",
    price: 99.99,
    stock: 50,
    category: "Accesorios",
    image_url: "https://example.com/mouse.jpg",
  },
  {
    name: "Teclado Mecánico Keychron",
    description: "RGB, switches brown, bluetooth",
    price: 79.99,
    stock: 25,
    category: "Accesorios",
    image_url: "https://example.com/keyboard.jpg",
  },
  {
    name: 'Monitor Dell 27" 4K',
    description: "4K UHD, 144Hz, HDR",
    price: 499.99,
    stock: 15,
    category: "Electrónica",
    image_url: "https://example.com/monitor.jpg",
  },
];

// ✅ Solo exportar la función, NO ejecutarla automáticamente
export const seedDatabase = async () => {
  try {
    const count = await Product.countDocuments();

    // Opción 1: Solo sembrar si está vacía
    if (count > 0) {
      console.log(`✅ Database already has ${count} products. Skipping seed.`);
      return;
    }

    // Opción 2: Si quieres resetear siempre (comentar Opción 1 y descomentar esto)
    // await Product.deleteMany({});
    // console.log("🗑️  Cleared existing products");

    const result = await Product.insertMany(products);
    console.log(`✅ Database seeded with ${result.length} products!`);

    // ❌ NO usar process.exit() aquí
    // ❌ La conexión debe mantenerse abierta para el servidor
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error; // Propagar el error para que lo maneje el llamador
  }
};

// ❌ REMOVER ESTA LÍNEA - No ejecutar automáticamente
// seedDatabase().catch(...);
