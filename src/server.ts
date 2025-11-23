import express from "express";
import cors from "cors";
import { connectToDatabase, closeDatabase } from "./config/db";
import McpServer from "./mcpServer/mcpServer";
import { seedDatabase } from "./data/seed";

const app = express();
const port = 3500;

// CORS
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  }),
);

// Middleware para logging
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

async function start() {
  try {
    console.log("🚀 Initializing MCP Server...\n");

    await connectToDatabase();
    await seedDatabase();

    const mcpServer = new McpServer();

    // ✅ Ruta para StreamableHTTP (POST)
    app.post("/mcp", async (req, res) => {
      await mcpServer.handleStreamableHttp(req, res);
    });

    // Health check
    app.get("/health", (req, res) => {
      res.json({
        status: "ok",
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
      });
    });

    // Ruta raíz para info
    app.get("/", (req, res) => {
      res.json({
        name: "MCP Catalog Server",
        version: "1.0.0",
        endpoints: {
          mcp: "POST /mcp (StreamableHTTP)",
          health: "GET /health",
        },
      });
    });

    app.listen(port, () => {
      console.log("\n" + "=".repeat(60));
      console.log("🎉 MCP Server is running successfully!");
      console.log("=".repeat(60));
      console.log(`📍 Server:               http://localhost:${port}`);
      console.log(`📡 StreamableHTTP:       http://localhost:${port}/mcp`);
      console.log(`💚 Health:               http://localhost:${port}/health`);
      console.log("=".repeat(60) + "\n");
    });
  } catch (error) {
    console.error("\n❌ Failed to start server:");
    console.error(error);
    await closeDatabase();
    process.exit(1);
  }
}

const gracefulShutdown = async () => {
  console.log("\n⚠️  Shutting down...");
  await closeDatabase();
  process.exit(0);
};

process.on("SIGINT", gracefulShutdown);
process.on("SIGTERM", gracefulShutdown);

start();
