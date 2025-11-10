import Product from "../models/Product";
import { IProduct } from "../models/Product";
export const searchProducts = async (query: string) => {
  const products = await Product.find({
    $or: [
      { name: new RegExp(query, "i") },
      { category: new RegExp(query, "i") },
      { description: new RegExp(query, "i") },
    ],
  });
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(products, null, 2),
      },
    ],
  };
};
export const getProducts = async () => {
  const products = await Product.find();
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(products, null, 2),
      },
    ],
  };
};
export const getProductById = async (id: string) => {
  const product = await Product.findById(id);
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(product, null, 2),
      },
    ],
  };
};
export const createProduct = async (productData: IProduct) => {
  const product = new Product(productData);
  await product.save();
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(product, null, 2),
      },
    ],
  };
};
export const updateProduct = async (id: string, productData: IProduct) => {
  const product = await Product.findByIdAndUpdate(id, productData, {
    new: true,
  });
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(product, null, 2),
      },
    ],
  };
};
export const deleteProduct = async (id: string) => {
  const product = await Product.findByIdAndDelete(id);
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(product, null, 2),
      },
    ],
  };
};
