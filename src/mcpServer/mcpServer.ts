import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import {
  searchProducts,
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../services/services";
import { Request, Response } from "express";

class McpServer {
  private server: Server;
  private transports = new Map<string, StreamableHTTPServerTransport>();

  constructor() {
    this.server = new Server(
      {
        name: "MCP Server",
        version: "1.0.0",
      },
      {
        capabilities: {
          tools: {},
        },
      },
    );

    this.setupErrorHandlers();
    this.setupToolHandlers();
  }

  private setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        {
          name: "search_products",
          description: "Buscar productos por nombre o categoría",
          inputSchema: {
            type: "object",
            properties: {
              query: {
                type: "string",
                description: "Término de búsqueda (nombre o descripción)",
              },
            },
            required: ["query"],
          },
        },
        {
          name: "get_all_products",
          description: "Obtener todos los productos disponibles",
          inputSchema: {
            type: "object",
            properties: {},
          },
        },
        {
          name: "get_product_details",
          description: "Obtener detalles de un producto específico",
          inputSchema: {
            type: "object",
            properties: {
              product_id: {
                type: "string",
                description: "ID del producto",
              },
            },
            required: ["product_id"],
          },
        },
        {
          name: "create_product",
          description: "Crear un nuevo producto",
          inputSchema: {
            type: "object",
            properties: {
              name: {
                type: "string",
                description: "Nombre del producto",
              },
              description: {
                type: "string",
                description: "Descripción del producto",
              },
              price: {
                type: "number",
                description: "Precio del producto",
              },
              stock: {
                type: "number",
                description: "Cantidad en stock del producto",
              },
              category: {
                type: "string",
                description: "Categoría del producto",
              },
              image_url: {
                type: "string",
                description: "URL de la imagen del producto",
              },
            },
            required: ["name", "description", "price"],
          },
        },
        {
          name: "update_product",
          description: "Actualizar detalles de un producto existente",
          inputSchema: {
            type: "object",
            properties: {
              product_id: {
                type: "string",
                description: "ID del producto",
              },
              name: {
                type: "string",
                description: "Nombre del producto",
              },
              description: {
                type: "string",
                description: "Descripción del producto",
              },
              price: {
                type: "number",
                description: "Precio del producto",
              },
              stock: {
                type: "number",
                description: "Cantidad en stock del producto",
              },
              image_url: {
                type: "string",
                description: "URL de la imagen del producto",
              },
            },
            required: ["product_id", "name", "description", "price"],
          },
        },
        {
          name: "delete_product",
          description: "Eliminar un producto existente",
          inputSchema: {
            type: "object",
            properties: {
              product_id: {
                type: "string",
                description: "ID del producto",
              },
            },
            required: ["product_id"],
          },
        },
      ],
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params as {
        name: string;
        arguments: any;
      };

      switch (name) {
        case "search_products":
          return await searchProducts(args.query as string);

        case "get_all_products":
          return await getProducts();

        case "get_product_details":
          return await getProductById(args.product_id as string);

        case "create_product":
          return await createProduct(args);

        case "update_product":
          return await updateProduct(args.product_id as string, args);

        case "delete_product":
          return await deleteProduct(args.product_id as string);

        default:
          throw new Error(`Unknown tool: ${name}`);
      }
    });
  }

  private setupErrorHandlers() {
    this.server.onerror = (error) => {
      console.error(`MCP Server Error: ${error.message}`);
    };

    process.on("uncaughtException", (error) => {
      console.error(`Uncaught Exception: ${error.message}`);
    });

    process.on("unhandledRejection", (reason, promise) => {
      console.error(`Unhandled Rejection at: ${promise}, reason: ${reason}`);
    });
  }

  // ✅ Método único para manejar StreamableHTTP (GET y POST)
  public async handleStreamableHttp(req: Request, res: Response) {
    const sessionId =
      (req.query.sessionId as string) || `session-${Date.now()}`;

    try {
      if (req.method === "POST") {
        // POST: Manejar todas las peticiones MCP
        console.log(`📬 Received MCP request`);

        // ✅ Crear un nuevo transporte para cada request (stateless)
        const transport = new StreamableHTTPServerTransport({
          sessionIdGenerator: undefined,
          enableJsonResponse: true,
        });

        // Limpiar cuando se cierre la respuesta
        res.on("close", () => {
          transport.close();
        });

        // Conectar el servidor al transporte
        await this.server.connect(transport);

        // Manejar la solicitud
        await transport.handleRequest(req, res, req.body);
      } else {
        res.status(405).json({ error: "Method not allowed. Use POST." });
      }
    } catch (error) {
      console.error("❌ Error in StreamableHTTP:", error);
      if (!res.headersSent) {
        res.status(500).json({ error: (error as Error).message });
      }
    }
  }
}

export default McpServer;
