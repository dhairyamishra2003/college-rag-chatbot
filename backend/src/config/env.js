import dotenv from "dotenv";

dotenv.config();

const toNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

// Validate GEMINI_API_KEY at startup
const validateConfig = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === "") {
    console.warn("\n⚠️  WARNING: GEMINI_API_KEY is not configured.");
    console.warn("    The chatbot will use weak fallback embeddings (128-dim instead of 768-dim).");
    console.warn("    To enable full RAG functionality, set GEMINI_API_KEY in your .env file.");
    console.warn("    Example: GEMINI_API_KEY=sk_your_key_here\n");
    return false;
  }
  return true;
};

const isApiKeyConfigured = validateConfig();

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: toNumber(process.env.PORT, 5000),
  mongodbUri: process.env.MONGODB_URI || "",
  jwtSecret: process.env.JWT_SECRET || "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  geminiChatModel: process.env.GEMINI_CHAT_MODEL || "gemini-1.5-flash",
  geminiEmbeddingModel: process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001",
  chromaUrl: process.env.CHROMA_URL || "",
  chromaCollectionName: process.env.CHROMA_COLLECTION_NAME || "college_knowledge",
  topK: toNumber(process.env.TOP_K, 5),
  similarityThreshold: toNumber(process.env.SIMILARITY_THRESHOLD, 0.7),
  confidenceThreshold: toNumber(process.env.CONFIDENCE_THRESHOLD, 0.32),
  chunkSize: toNumber(process.env.CHUNK_SIZE, 800),
  chunkOverlap: toNumber(process.env.CHUNK_OVERLAP, 150),
  maxFileSizeMb: toNumber(process.env.MAX_FILE_SIZE_MB, 10),
  uploadDir: process.env.UPLOAD_DIR || "./uploads",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  isApiKeyConfigured,
};
