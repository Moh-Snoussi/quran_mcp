# Quran MCP Server

A Model Context Protocol (MCP) server that provides semantic search capabilities for the Holy Quran. This server retrieves pre-processed verse data and enables intelligent verse lookup based on meaning and context.

**This is a research project** exploring semantic search applications for religious texts using modern AI embedding techniques.

## Overview

This MCP server provides semantic search capabilities for Quran verses using modern AI embedding techniques. **Important**: This server only retrieves data - it does not process or digest the Quran texts. All verse embeddings and data must be pre-processed and stored in the vector database before using this server.

## Features

- **Semantic Search**: Find verses by meaning, not just keywords
- **Multiple Languages**: Support for Arabic original text and various translations
- **Vector Database**: Retrieves from Qdrant vector database for efficient similarity search
- **MCP Integration**: Model Context Protocol server for easy integration with AI assistants
- **Pre-processed Data**: Works with pre-computed embeddings stored in vector database

## Prerequisites

Before using this MCP server, you must:

1. **Process Quran Data**: Use the embedding pipeline to convert Quran verses to vector embeddings
2. **Store in Database**: Ensure all embeddings are stored in your Qdrant vector database
3. **Configure Access**: Set up proper connection to your vector database

## Architecture

The MCP server:

1. **Receives Queries**: Accepts search requests via MCP protocol
2. **Generates Query Embeddings**: Converts search queries to vector embeddings
3. **Retrieves Similar Verses**: Searches pre-stored verse embeddings in Qdrant
4. **Returns Results**: Provides relevant verses with metadata

**Note**: This server does NOT process or digest the original XML Quran files. All data processing must be completed beforehand.

## Available Texts

The server can retrieve from pre-processed versions of:

- Arabic (Original) - Tanzil.info verified text
- English Translations:
  - Pickthall
  - Yusuf Ali
  - Shakir
- English Transliteration
- Indonesian (Bahasa Indonesia)

## Use Cases

- **Research**: Find verses related to specific topics or themes
- **Study**: Discover connections between different parts of the Quran
- **Reference**: Quick lookup of verses by meaning or concept
- **Cross-referencing**: Find similar verses across different translations

## Technology Stack

- **TypeScript/Node.js**: Core MCP server
- **Qdrant**: Vector database for semantic search (data retrieval only)
- **OpenAI API**: Query embedding generation
- **MCP SDK**: Model Context Protocol implementation
- **Zod**: Schema validation

## Getting Started

1. **Prerequisites**: Ensure your Quran data is already processed and stored in Qdrant

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   - OpenAI API key for query embedding
   - Qdrant connection details

4. Build the project:
   ```bash
   npm run build
   ```

5. Start the MCP server:
   ```bash
   npm start
   ```

## Data Requirements

This server requires pre-processed data including:

- Vector embeddings for all verses
- Verse metadata (chapter, verse number, translation info)
- Proper indexing in Qdrant vector database

## Example Queries

The server can handle semantic queries like:

- "verses about patience and perseverance"
- "what does the Quran say about charity"
- "passages about the afterlife"
- "verses encouraging knowledge and learning"

The system will find relevant verses even if they use different terminology than your query.
