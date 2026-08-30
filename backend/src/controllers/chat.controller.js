import Conversation from "../models/Conversation.model.js";
import Message from "../models/Message.model.js";
import Feedback from "../models/Feedback.model.js";
import Collection from "../models/Collection.model.js";
import { generateEmbedding } from "../rag/embeddings.js";
import { vectorStore } from "../rag/vectorStore.js";
import {
  generateGroundedAnswer,
  generateCollectionFAQs,
} from "../rag/llm.js";
import { ragHealthStatus } from "../config/db.js";
import { env } from "../config/env.js";
import mongoose from "mongoose";

// In-memory conversations store for Demo Mode
const demoConversations = [
  {
    _id: "conv_demo_1",
    title: "B.Tech Fees & Scholarships",
    collectionName: "Admissions",
    updatedAt: new Date(),
  },
];

const demoMessages = {
  conv_demo_1: [
    {
      _id: "msg_demo_1",
      role: "user",
      content: "What is the fee for B.Tech Computer Science?",
      createdAt: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      _id: "msg_demo_2",
      role: "assistant",
      content:
        "Based on official college records (**College_Admissions_Handbook_2026.txt**, Page 2):\n\n• B.Tech Computer Science & Engineering: Tuition fee is ₹1,40,000 per year. Examination fee is ₹5,000 per semester.\n• Security Deposit: A one-time refundable caution deposit of ₹10,000 is payable during initial admission.",
      sources: [
        {
          documentName: "College_Admissions_Handbook_2026.txt",
          pageNumber: 2,
          contentPreview:
            "Fee Structure for Academic Year 2026-2027: B.Tech Computer Science tuition fee is ₹1,40,000...",
          relevanceScore: 0.94,
        },
      ],
      feedback: "UP",
      createdAt: new Date(Date.now() - 3500000).toISOString(),
    },
  ],
};

export const askQuestion = async (req, res, next) => {
  try {
    // Support both question and message property names
    const questionText = req.body.question || req.body.message;
    const {
      conversationId,
      collectionId,
      language = "English",
    } = req.body;

    const userId = req.user ? req.user._id || req.user.id : null;

    if (!questionText || questionText.trim() === "") {
      return res.status(400).json({
        message: "Question cannot be empty.",
      });
    }

    const cleanQuestion = questionText.trim();
    process.stdout.write("\n🔵 NEW QUESTION RECEIVED: " + cleanQuestion + "\n");
    console.log("Processing question...");

    let activeConversation = null;
    let history = [];

    if (
      mongoose.connection.readyState === 1 &&
      mongoose.isValidObjectId(conversationId)
    ) {
      activeConversation = await Conversation.findOne({
        _id: conversationId,
        userId,
      });

      if (activeConversation) {
        history = await Message.find({
          conversationId,
        })
          .sort({ createdAt: 1 })
          .limit(10);
      }
    }

    // =========================================================
    // 1. Generate query embedding
    // =========================================================

    console.log("Step 1: Generating embedding...");
    const embeddingResult = await generateEmbedding(cleanQuestion);
    
    // Handle both old array format and new object format
    const queryEmbedding = embeddingResult.values || embeddingResult;
    const embeddingQuality = embeddingResult.quality || (Array.isArray(embeddingResult) ? "unknown" : embeddingResult.quality);

    console.log("\n========== RAG EMBEDDING DEBUG ==========");
    console.log("Question:", cleanQuestion);
    console.log("Embedding generated:", Array.isArray(queryEmbedding) ? `YES (${queryEmbedding.length} dimensions, quality: ${embeddingQuality})` : "NO");
    if (queryEmbedding && Array.isArray(queryEmbedding)) {
      console.log("Sample embedding values:", queryEmbedding.slice(0, 5));
    }
    console.log("==========================================\n");

    // =========================================================
    // 2. Perform Hybrid Search
    // =========================================================

    console.log("Step 2: Searching vector store...");
    const retrievedChunks = await vectorStore.searchSimilarChunks(
      queryEmbedding,
      {
        queryText: cleanQuestion,
        topK: 4,
        similarityThreshold: env.similarityThreshold,
        collectionId:
          collectionId && collectionId !== "all"
            ? collectionId
            : null,
      }
    );

    // =========================================================
    // RAG DEBUG
    // =========================================================

    console.log("\n========== RAG DEBUG ==========");
    console.log("Question:", cleanQuestion);
    console.log("Chunks retrieved:", retrievedChunks.length);

    if (retrievedChunks.length === 0) {
      console.log("⚠️  NO CHUNKS RETRIEVED. This may indicate:");
      console.log("  - Query doesn't match any documents");
      console.log("  - Vector store is empty");
      console.log("  - Similarity threshold is too high");
      console.log("  - Embedding quality is poor (using fallback)");
    }

    retrievedChunks.forEach((chunk, index) => {
      console.log(`\n----- Chunk ${index + 1} -----`);
      console.log("Document:", chunk.documentName);
      console.log("Collection:", chunk.collectionName);
      console.log("Page:", chunk.pageNumber);
      console.log("Vector Score:", chunk.vectorScore);
      console.log("Keyword Score:", chunk.keywordScore);
      console.log("Relevance Score:", chunk.relevanceScore);
      console.log("Content preview:", chunk.content.substring(0, 100) + "...");
    });

    console.log("\n================================\n");

    // =========================================================
    // 3. Confidence Filtering - Dynamic threshold based on embedding quality
    // =========================================================

    const maxScore =
      retrievedChunks.length > 0
        ? Math.max(
            ...retrievedChunks.map(
              (chunk) => chunk.relevanceScore || 0
            )
          )
        : 0;

    // Use dynamic confidence threshold:
    // - Higher (0.5-0.7) for production embeddings (high quality)
    // - Lower (0.2-0.3) for fallback embeddings (degraded quality)
    const CONFIDENCE_THRESHOLD = embeddingQuality === "production" ? 0.5 : 0.3;

    console.log("========== CONFIDENCE DEBUG ==========");
    console.log("Embedding quality:", embeddingQuality);
    console.log("Maximum relevance score:", maxScore);
    console.log("Confidence threshold:", CONFIDENCE_THRESHOLD);
    console.log("Chunks before confidence filter:", retrievedChunks.length);

    const effectiveChunks =
      maxScore >= CONFIDENCE_THRESHOLD
        ? retrievedChunks
        : [];

    if (effectiveChunks.length === 0 && retrievedChunks.length > 0) {
      console.log(`⚠️  All ${retrievedChunks.length} chunks rejected by confidence filter`);
      console.log(`   Max score ${maxScore} < threshold ${CONFIDENCE_THRESHOLD}`);
      if (embeddingQuality === "fallback") {
        console.log("   (Low threshold due to fallback embeddings)");
      }
    }

    console.log(
      "Chunks after confidence filter:",
      effectiveChunks.length
    );

    console.log("=======================================\n");

    // =========================================================
    // 4. Generate grounded AI response
    // =========================================================

    const { answer, sources } = await generateGroundedAnswer({
      question: cleanQuestion,
      retrievedChunks: effectiveChunks,
      conversationHistory: history,
      language,
    });

    // =========================================================
    // 5. Save conversation
    // =========================================================

    let savedUserMessageId = null;
    let savedAssistantMessageId = null;
    let returnConvId = conversationId;

    if (
      mongoose.connection.readyState === 1 &&
      userId &&
      mongoose.isValidObjectId(userId)
    ) {
      if (!activeConversation) {
        const title =
          cleanQuestion.split(/\s+/).slice(0, 6).join(" ") + "...";

        activeConversation = await Conversation.create({
          userId,
          title,
          collectionId:
            collectionId && collectionId !== "all"
              ? collectionId
              : null,
          collectionName: "All Knowledge",
        });

        returnConvId = activeConversation._id;
      }

      const savedUserMessage = await Message.create({
        conversationId: activeConversation._id,
        userId,
        role: "user",
        content: cleanQuestion,
        sources: [],
      });

      const savedAssistantMessage = await Message.create({
        conversationId: activeConversation._id,
        userId,
        role: "assistant",
        content: answer,
        sources,
      });

      savedUserMessageId = savedUserMessage._id;
      savedAssistantMessageId = savedAssistantMessage._id;

      activeConversation.lastMessageAt = new Date();

      await activeConversation.save();
    } else {
      // Demo in-memory session tracking

      if (!returnConvId) {
        returnConvId = "conv_" + Date.now();

        demoConversations.unshift({
          _id: returnConvId,
          title:
            cleanQuestion.split(/\s+/).slice(0, 6).join(" ") + "...",
          collectionName: "All Knowledge",
          updatedAt: new Date(),
        });

        demoMessages[returnConvId] = [];
      }

      savedUserMessageId = "msg_u_" + Date.now();
      savedAssistantMessageId = "msg_a_" + Date.now();

      if (!demoMessages[returnConvId]) {
        demoMessages[returnConvId] = [];
      }

      demoMessages[returnConvId].push({
        _id: savedUserMessageId,
        role: "user",
        content: cleanQuestion,
        createdAt: new Date().toISOString(),
      });

      demoMessages[returnConvId].push({
        _id: savedAssistantMessageId,
        role: "assistant",
        content: answer,
        sources,
        feedback: null,
        createdAt: new Date().toISOString(),
      });
    }

    // =========================================================
    // 6. API Response
    // =========================================================

    res.status(200).json({
      answer,
      message: answer,
      sources,
      conversationId: returnConvId,
      userMessageId: savedUserMessageId,
      messageId: savedAssistantMessageId,
      chunksRetrieved: effectiveChunks.length,
      embeddingQuality,
      language,
    });
  } catch (error) {
    console.error("❌ askQuestion error:", error.message);
    console.error("Stack:", error.stack);
    next(error);
  }
};

// =============================================================
// Conversations
// =============================================================

export const getConversations = async (req, res, next) => {
  try {
    const userId = req.user ? req.user._id || req.user.id : null;

    if (
      mongoose.connection.readyState === 1 &&
      mongoose.isValidObjectId(userId)
    ) {
      const conversations = await Conversation.find({
        userId,
      })
        .sort({ updatedAt: -1 })
        .lean();

      return res.status(200).json(conversations);
    }

    res.status(200).json(demoConversations);
  } catch (error) {
    res.status(200).json(demoConversations);
  }
};

// =============================================================
// Create Conversation
// =============================================================

export const createConversation = async (req, res, next) => {
  try {
    const { title, collectionId } = req.body;

    const userId = req.user ? req.user._id || req.user.id : null;

    if (
      mongoose.connection.readyState === 1 &&
      mongoose.isValidObjectId(userId)
    ) {
      const conversation = await Conversation.create({
        userId,
        title: title || "New Conversation",
        collectionId:
          collectionId && collectionId !== "all"
            ? collectionId
            : null,
      });

      return res.status(201).json(conversation);
    }

    const newConv = {
      _id: "conv_" + Date.now(),
      title: title || "New Conversation",
      collectionName: "All Knowledge",
      updatedAt: new Date(),
    };

    demoConversations.unshift(newConv);
    demoMessages[newConv._id] = [];

    res.status(201).json(newConv);
  } catch (error) {
    next(error);
  }
};

// =============================================================
// Get Conversation Messages
// =============================================================

export const getConversationMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.params;

    if (
      mongoose.connection.readyState === 1 &&
      mongoose.isValidObjectId(conversationId)
    ) {
      const messages = await Message.find({
        conversationId,
      }).sort({ createdAt: 1 });

      return res.status(200).json(messages);
    }

    res.status(200).json(demoMessages[conversationId] || []);
  } catch (error) {
    res.status(200).json([]);
  }
};

// =============================================================
// Delete Conversation
// =============================================================

export const deleteConversation = async (req, res, next) => {
  try {
    const { conversationId } = req.params;

    if (
      mongoose.connection.readyState === 1 &&
      mongoose.isValidObjectId(conversationId)
    ) {
      await Conversation.findByIdAndDelete(conversationId);
      await Message.deleteMany({ conversationId });
      await Feedback.deleteMany({ conversationId });
    } else {
      const idx = demoConversations.findIndex(
        (c) => c._id === conversationId
      );

      if (idx !== -1) {
        demoConversations.splice(idx, 1);
      }

      delete demoMessages[conversationId];
    }

    res.status(200).json({
      message: "Conversation deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// =============================================================
// Submit Feedback
// =============================================================

export const submitFeedback = async (req, res, next) => {
  try {
    const {
      messageId,
      feedback,
      comment,
      conversationId,
    } = req.body;

    const userId = req.user ? req.user._id || req.user.id : null;

    if (
      mongoose.connection.readyState === 1 &&
      messageId &&
      mongoose.isValidObjectId(messageId)
    ) {
      await Feedback.findOneAndUpdate(
        { messageId, userId },
        {
          feedback,
          comment,
          conversationId,
        },
        {
          upsert: true,
          new: true,
        }
      );
    }

    res.status(200).json({
      message: "Feedback recorded",
      feedback,
    });
  } catch (error) {
    next(error);
  }
};

// =============================================================
// Collection FAQs
// =============================================================

export const getCollectionFAQsHandler = async (
  req,
  res,
  next
) => {
  try {
    const { collectionName } = req.query;

    const chunks = vectorStore.getCollectionChunks(
      collectionName || "Admissions"
    );

    const faqs = await generateCollectionFAQs(
      collectionName || "Admissions",
      chunks
    );

    res.status(200).json(faqs);
  } catch (error) {
    next(error);
  }
};

// =============================================================
// RAG System Health Check
// =============================================================

export const getRagHealthHandler = async (req, res, next) => {
  try {
    res.status(200).json({
      status: ragHealthStatus.vectorStoreInitialized ? "operational" : "degraded",
      vectorStore: {
        initialized: ragHealthStatus.vectorStoreInitialized,
        chunkCount: ragHealthStatus.vectorStoreChunkCount,
      },
      database: {
        mongodbConnected: ragHealthStatus.mongodbConnected,
      },
      embedding: {
        apiKeyConfigured: ragHealthStatus.apiKeyConfigured,
        fallbackMode: ragHealthStatus.fallbackMode,
        quality: ragHealthStatus.apiKeyConfigured ? "production" : "degraded",
      },
      lastError: ragHealthStatus.lastError || null,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};