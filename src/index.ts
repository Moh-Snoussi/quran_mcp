import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import { QdrantClient } from "@qdrant/js-client-rest";
import OpenAI from "openai";
import * as dotenv from "dotenv";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import express from "express";
import { randomUUID } from "crypto";

// Get the directory of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from the project root
dotenv.config({ path: join(__dirname, '..', '.env') });

// Configuration with validation
const QDRANT_URL = process.env.QDRANT_URL;
const QDRANT_API_KEY = process.env.QDRANT_API_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const COLLECTION_NAME = process.env.COLLECTION_NAME || "quran_openai";
const EMBEDDING_MODEL = process.env.EMBEDDING_MODEL || "text-embedding-3-small";
const PORT = process.env.PORT || 3000;

// Validate required environment variables
if (!QDRANT_URL) {
  console.error("QDRANT_URL environment variable is required");
  process.exit(1);
}
if (!QDRANT_API_KEY) {
  console.error("QDRANT_API_KEY environment variable is required");
  process.exit(1);
}
if (!OPENAI_API_KEY) {
  console.error("OPENAI_API_KEY environment variable is required");
  process.exit(1);
}

// Initialize clients
const qdrantClient = new QdrantClient({
  url: QDRANT_URL,
  apiKey: QDRANT_API_KEY,
});

const openai = new OpenAI({
  apiKey: OPENAI_API_KEY,
});

// Create MCP server
const server = new McpServer({
  name: "Quran Search",
  version: "1.0.0",
});

// Register search tool
server.registerTool(
  "search_quran",
  {
    description: "Search for Quranic verses based on a natural language query or concept.",
    inputSchema: {
      query: z.string().describe("The search query or concept to look for in the Quran"),
      limit: z.number().optional().default(5).describe("Maximum number of results to return"),
    },
  },
  async ({ query, limit }) => {
    try {
      // 1. Generate embedding for the query
      const embeddingResponse = await openai.embeddings.create({
        model: EMBEDDING_MODEL,
        input: query,
      });
      const queryVector = embeddingResponse.data[0].embedding;

      // 2. Search in Qdrant
      const searchResults = await qdrantClient.search(COLLECTION_NAME, {
        vector: queryVector,
        limit: limit,
      });

      // 3. Format results
      if (searchResults.length === 0) {
        return {
          content: [{ type: "text", text: "No matching verses found." }],
        };
      }

      const formattedResults = searchResults.map((hit: any) => {
        const p = hit.payload;
        return `Surah ${p.chapter_name} (${p.chapter_id}:${p.verse_id})\nText: ${p.text}`;
      }).join("\n\n---\n\n");

      return {
        content: [{ type: "text", text: formattedResults }],
      };
    } catch (error: any) {
      return {
        content: [{ type: "text", text: `Error searching Quran: ${error.message}` }],
        isError: true,
      };
    }
  }
);

// Start the server
async function main() {
  // Check if --stdio argument is provided
  const useStdio = process.argv.includes('--stdio');

  if (useStdio) {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Quran Search MCP server running on stdio");
  } else {
    // HTTP mode using StreamableHTTP transport with Express
    const app = express();

    // Middleware to parse JSON bodies
    app.use(express.json());

    // Create transport with session ID generator (stateful mode)
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: () => randomUUID(),
    });

    // Connect the MCP server to the transport
    await server.connect(transport);

    // Set up the MCP endpoint
    app.post('/mcp', (req, res) => {
      transport.handleRequest(req, res, req.body);
    });

    // Health check endpoint
    app.get('/health', (req, res) => {
      res.json({ status: 'ok', message: 'Quran Search MCP server is running' });
    });

    // Start the HTTP server
    const port = parseInt(PORT as string);
    app.listen(port, () => {
      console.error(`Quran Search MCP server running on HTTP port ${port}`);
      console.error(`MCP endpoint: http://localhost:${port}/mcp`);
      console.error(`Health check: http://localhost:${port}/health`);
      console.error(`Connect using StreamableHTTP transport`);
    });
  }
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});
