import mongoose from "mongoose";
import { env } from "./env.js";
import { vectorStore } from "../rag/vectorStore.js";
import { seedInitialData } from "../services/seedData.js";

// Global RAG health status
export let ragHealthStatus = {
  vectorStoreInitialized: false,
  vectorStoreChunkCount: 0,
  apiKeyConfigured: env.isApiKeyConfigured,
  mongodbConnected: false,
  fallbackMode: false,
  lastError: null,
};

export const connectDB = async () => {
  const uri = env.mongodbUri || "mongodb://127.0.0.1:27017/college_rag_chatbot";
  mongoose.set("strictQuery", true);

  // Log startup config
  console.log("\n========== RAG SYSTEM STARTUP ==========");
  console.log(`API Key Configured: ${env.isApiKeyConfigured ? "✅ YES" : "❌ NO"}`);
  console.log(`Embedding Model: ${env.isApiKeyConfigured ? env.geminiEmbeddingModel : "Fallback (128-dim)"}`);
  console.log("========================================\n");

  // Initialize ChromaDB or in-memory vector index
  try {
    await vectorStore.initChroma();
    ragHealthStatus.vectorStoreInitialized = true;
    console.log("✅ Vector Store (ChromaDB) initialized.");
  } catch (error) {
    console.error("❌ Vector Store initialization failed:", error.message);
    ragHealthStatus.vectorStoreInitialized = false;
    ragHealthStatus.lastError = `Vector Store init failed: ${error.message}`;
  }

  try {
    const connection = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log(`✅ MongoDB connected: ${connection.connection.host}`);
    ragHealthStatus.mongodbConnected = true;
    
    // Seed DB and Vector Store
    const seedResult = await seedInitialData(true);
    ragHealthStatus.vectorStoreChunkCount = seedResult.chunkCount || 0;
    ragHealthStatus.fallbackMode = !env.isApiKeyConfigured;
  } catch (error) {
    console.warn("⚠️ MongoDB server is not running on 127.0.0.1:27017.");
    console.log("ℹ️ Starting in Standalone Demo Mode with in-memory Vector Store active.");
    ragHealthStatus.mongodbConnected = false;
    
    // Disable mongoose buffering to prevent timeout hangs in demo mode
    mongoose.set("bufferCommands", false);
    
    // Seed in-memory vector store directly
    const seedResult = await seedInitialData(false);
    ragHealthStatus.vectorStoreChunkCount = seedResult.chunkCount || 0;
    ragHealthStatus.fallbackMode = !env.isApiKeyConfigured;
  }

  // Final startup diagnostics
  console.log("\n========== RAG HEALTH CHECK ==========");
  console.log(`Vector Store: ${ragHealthStatus.vectorStoreInitialized ? "✅ Ready" : "❌ Failed"} (${ragHealthStatus.vectorStoreChunkCount} chunks)`);
  console.log(`MongoDB: ${ragHealthStatus.mongodbConnected ? "✅ Connected" : "⚠️ Offline (Demo Mode)"}`);
  console.log(`API Key: ${ragHealthStatus.apiKeyConfigured ? "✅ Configured" : "⚠️ Missing (using fallback)"}`);
  if (ragHealthStatus.lastError) {
    console.log(`Last Error: ${ragHealthStatus.lastError}`);
  }
  console.log("======================================\n");
};
