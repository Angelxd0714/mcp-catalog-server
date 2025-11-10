import mongoose from "mongoose";

export const dbConfig = {
  host: "localhost",
  port: 27018,
  username: "mongo",
  password: "mongo",
  database: "mcp_catalog",
};

// Agrega authSource=admin al final
export const dbUrl = `mongodb://${dbConfig.username}:${dbConfig.password}@${dbConfig.host}:${dbConfig.port}/${dbConfig.database}?authSource=admin`;

let isConnected = false;

export const connectToDatabase = async () => {
  if (isConnected) {
    console.error("⚠️  MongoDB already connected");
    return;
  }

  try {
    await mongoose.connect(dbUrl, {});
    isConnected = true;
    console.error("✅ MongoDB connected successfully");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    throw error;
  }
};

export const closeDatabase = async () => {
  if (!isConnected) {
    console.error("⚠️  MongoDB not connected");
    return;
  }

  try {
    await mongoose.disconnect();
    isConnected = false;
    console.error("✅ MongoDB disconnected successfully");
  } catch (error) {
    console.error("❌ MongoDB disconnection error:", error);
    throw error;
  }
};
