import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../config/env.js";

let genAI = null;
let embeddingQualityMode = "fallback";  // Track quality mode

if (env.geminiApiKey) {
  genAI = new GoogleGenerativeAI(env.geminiApiKey);
  embeddingQualityMode = "production";
}

/**
 * Fallback lightweight pseudo-embedding generation (128-dim vector)
 * for testing and offline development when GEMINI_API_KEY is not set.
 */
function createFallbackEmbedding(text) {
  const dim = 128;
  const vector = new Array(dim).fill(0);
  const normalized = (text || "").toLowerCase().replace(/[^a-z0-9\s]/g, "");
  const words = normalized.split(/\s+/).filter(Boolean);

  words.forEach((w, idx) => {
    let hash = 0;
    for (let i = 0; i < w.length; i++) {
      hash = (hash << 5) - hash + w.charCodeAt(i);
      hash |= 0;
    }
    const bucket = Math.abs(hash) % dim;
    vector[bucket] += 1.0 / (idx + 1);
  });

  // Normalize to unit length
  const norm = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0)) || 1;
  return vector.map((v) => v / norm);
}

/**
 * Computes cosine similarity between two numeric vectors.
 */
export const cosineSimilarity = (vecA, vecB) => {
  if (!vecA || !vecB || vecA.length === 0 || vecB.length === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  const len = Math.min(vecA.length, vecB.length);

  for (let i = 0; i < len; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  return denominator === 0 ? 0 : dot / denominator;
};

/**
 * Generates an embedding vector for given text using Gemini or fallback.
 * Returns object with embedding and quality metadata.
 */
export const generateEmbedding = async (text) => {
  if (!text || text.trim() === "") {
    return {
      values: new Array(768).fill(0),
      dimension: 768,
      quality: "fallback",
      usingFallback: true,
    };
  }

  if (genAI && env.geminiApiKey) {
    try {
      const model = genAI.getGenerativeModel({
        model: env.geminiEmbeddingModel || "text-embedding-004",
      });
      const result = await model.embedContent(text);
      return {
        values: result.embedding.values,
        dimension: result.embedding.values.length,
        quality: "production",
        usingFallback: false,
      };
    } catch (error) {
      console.warn("⚠️  Gemini embedding error, using fallback vector:", error.message);
      const fallback = createFallbackEmbedding(text);
      return {
        values: fallback,
        dimension: fallback.length,
        quality: "fallback",
        usingFallback: true,
      };
    }
  }

  // No API key configured - use fallback
  const fallback = createFallbackEmbedding(text);
  if (!env.isApiKeyConfigured) {
    // Only log once per startup to avoid spam
    if (embeddingQualityMode === "fallback") {
      console.warn("⚠️  Using fallback embeddings (128-dim). For better quality, configure GEMINI_API_KEY.");
    }
  }
  return {
    values: fallback,
    dimension: fallback.length,
    quality: "fallback",
    usingFallback: true,
  };
};

/**
 * Batch generates embeddings for multiple text strings.
 */
export const generateBatchEmbeddings = async (textArray) => {
  const embeddings = [];
  for (const text of textArray) {
    const embResult = await generateEmbedding(text);
    // Extract just the values array from the embedding object
    embeddings.push(embResult.values || embResult);
  }
  return embeddings;
};
