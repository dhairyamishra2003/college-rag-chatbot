import { ChromaClient } from "chromadb";
import { env } from "../config/env.js";
import { cosineSimilarity } from "./embeddings.js";

/**
 * Calculates keyword relevance score (token match & phrase match ratio)
 */
function calculateKeywordScore(queryText, chunkContent) {
  if (!queryText || !chunkContent) return 0;
  
  const cleanQ = queryText.toLowerCase().replace(/[^a-z0-9\s₹%-]/g, " ");
  const cleanC = chunkContent.toLowerCase().replace(/[^a-z0-9\s₹%-]/g, " ");
  
  const qTokens = cleanQ.split(/\s+/).filter((t) => t.length > 1);
  if (qTokens.length === 0) return 0;

  let matchedTokens = 0;
  for (const token of qTokens) {
    if (cleanC.includes(token)) {
      matchedTokens++;
    }
  }

  const tokenRatio = matchedTokens / qTokens.length;
  // Bonus if exact phrase or acronym appears
  const phraseBonus = cleanC.includes(cleanQ.trim()) ? 0.25 : 0;

  return Math.min(1.0, tokenRatio * 0.8 + phraseBonus);
}

class VectorStore {
  constructor() {
    this.inMemoryChunks = []; // Array of { id, embedding, content, metadata }
    this.chromaClient = null;
    this.collection = null;
    this.isChromaReady = false;

    if (env.chromaUrl) {
      try {
        const url = new URL(env.chromaUrl.startsWith("http") ? env.chromaUrl : `http://${env.chromaUrl}`);
        this.chromaClient = new ChromaClient({
          host: url.hostname,
          port: parseInt(url.port || (url.protocol === "https:" ? "443" : "8000")),
          ssl: url.protocol === "https:",
        });
      } catch (err) {
        // Fallback init
        try {
          this.chromaClient = new ChromaClient();
        } catch (e) {
          console.warn("ChromaClient init skipped:", err.message);
        }
      }
    }
  }

  async initChroma() {
    if (!this.chromaClient) return;
    try {
      this.collection = await this.chromaClient.getOrCreateCollection({
        name: env.chromaCollectionName || "college_knowledge",
      });
      this.isChromaReady = true;
      console.log(`ChromaDB initialized collection: ${env.chromaCollectionName}`);
    } catch (err) {
      console.warn("ChromaDB connection unavailable, using high-speed in-memory vector index:", err.message);
      this.isChromaReady = false;
    }
  }

  /**
   * Adds or replaces chunks with embeddings.
   */
  async addChunks(chunksWithEmbeddings) {
    if (!chunksWithEmbeddings || chunksWithEmbeddings.length === 0) return;

    for (const item of chunksWithEmbeddings) {
      const chunkId = `${item.documentId || "doc"}_${item.chunkIndex}`;
      
      // Remove any previous existing chunk with same id
      this.inMemoryChunks = this.inMemoryChunks.filter((c) => c.id !== chunkId);

      this.inMemoryChunks.push({
        id: chunkId,
        embedding: item.embedding,
        content: item.content,
        metadata: {
          documentId: item.documentId ? String(item.documentId) : "",
          documentName: item.documentName || "College Document",
          collectionId: item.collectionId ? String(item.collectionId) : "",
          collectionName: item.collectionName || "General",
          pageNumber: item.pageNumber || 1,
          chunkIndex: item.chunkIndex,
          tokenCount: item.tokenCount || 0,
          version: item.version || 1,
        },
      });
    }

    if (this.isChromaReady && this.collection) {
      try {
        const ids = chunksWithEmbeddings.map((c) => `${c.documentId}_${c.chunkIndex}`);
        const embeddings = chunksWithEmbeddings.map((c) => c.embedding);
        const metadatas = chunksWithEmbeddings.map((c) => ({
          documentId: String(c.documentId),
          documentName: c.documentName || "",
          collectionId: String(c.collectionId || ""),
          collectionName: c.collectionName || "General",
          pageNumber: c.pageNumber || 1,
          chunkIndex: c.chunkIndex,
          version: c.version || 1,
        }));
        const documents = chunksWithEmbeddings.map((c) => c.content);

        await this.collection.upsert({
          ids,
          embeddings,
          metadatas,
          documents,
        });
      } catch (err) {
        console.warn("ChromaDB upsert error:", err.message);
      }
    }
  }

  /**
   * Removes all chunks belonging to a document.
   */
  async deleteDocumentChunks(documentId) {
    const docIdStr = String(documentId);
    this.inMemoryChunks = this.inMemoryChunks.filter(
      (c) => c.metadata.documentId !== docIdStr
    );

    if (this.isChromaReady && this.collection) {
      try {
        await this.collection.delete({
          where: { documentId: docIdStr },
        });
      } catch (err) {
        console.warn("ChromaDB delete error:", err.message);
      }
    }
  }

  /**
   * Searches for top-k similar chunks using Hybrid Search (Cosine Similarity + Keyword Overlap).
   */
  async searchSimilarChunks(queryEmbedding, options = {}) {
    const queryText = options.queryText || "";
    const topK = options.topK || env.topK || 5;
    const similarityThreshold = options.similarityThreshold !== undefined ? options.similarityThreshold : (env.similarityThreshold || 0.3);
    const collectionId = options.collectionId ? String(options.collectionId) : null;
    const collectionName = options.collectionName || null;

    let candidateChunks = this.inMemoryChunks;

    if (collectionId && collectionId !== "all") {
      candidateChunks = candidateChunks.filter(
        (c) => c.metadata.collectionId === collectionId || c.metadata.collectionName?.toLowerCase() === collectionName?.toLowerCase()
      );
    }

    const scored = candidateChunks.map((chunk) => {
      const vectorScore = cosineSimilarity(queryEmbedding, chunk.embedding);
      const keywordScore = queryText ? calculateKeywordScore(queryText, chunk.content) : 0;

      // Hybrid combination: 70% vector semantic + 30% keyword match
      const combinedScore = queryText
        ? parseFloat((0.7 * vectorScore + 0.3 * keywordScore).toFixed(4))
        : parseFloat(vectorScore.toFixed(4));

      return {
        chunkId: chunk.id,
        content: chunk.content,
        documentId: chunk.metadata.documentId,
        documentName: chunk.metadata.documentName,
        collectionId: chunk.metadata.collectionId,
        collectionName: chunk.metadata.collectionName,
        pageNumber: chunk.metadata.pageNumber,
        chunkIndex: chunk.metadata.chunkIndex,
        vectorScore: parseFloat(vectorScore.toFixed(4)),
        keywordScore: parseFloat(keywordScore.toFixed(4)),
        relevanceScore: combinedScore,
      };
    });

    // Sort descending by hybrid relevance score
    scored.sort((a, b) => b.relevanceScore - a.relevanceScore);

    // Filter by threshold and take topK
    const results = scored
      .filter((item) => item.relevanceScore >= similarityThreshold)
      .slice(0, topK);

    return results;
  }

  /**
   * Returns all chunks for a specific document.
   */
  getDocumentChunks(documentId) {
    const docIdStr = String(documentId);
    return this.inMemoryChunks.filter((c) => c.metadata.documentId === docIdStr);
  }

  /**
   * Returns all chunks for a collection.
   */
  getCollectionChunks(collectionId) {
    const colIdStr = String(collectionId);
    return this.inMemoryChunks.filter((c) => c.metadata.collectionId === colIdStr || c.metadata.collectionName?.toLowerCase() === colIdStr.toLowerCase());
  }

  /**
   * Returns total chunk count and status.
   */
  getStats() {
    return {
      totalChunks: this.inMemoryChunks.length,
      isChromaReady: this.isChromaReady,
    };
  }
}

export const vectorStore = new VectorStore();

