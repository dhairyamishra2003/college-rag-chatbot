import { Router } from "express";
import {
  askQuestion,
  getConversations,
  createConversation,
  getConversationMessages,
  deleteConversation,
  submitFeedback,
  getCollectionFAQsHandler,
  getRagHealthHandler,
} from "../controllers/chat.controller.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authenticate(req, res, next);
  }
  req.user = null;
  next();
};

// Public / optional auth for queries (supports both POST / and POST /ask)
router.post("/", optionalAuth, askQuestion);
router.post("/ask", optionalAuth, askQuestion);
router.get("/faqs", getCollectionFAQsHandler);

// Health check endpoint (public, no auth required)
router.get("/health", getRagHealthHandler);

// Authenticated routes
router.use(authenticate);

router.get("/conversations", getConversations);
router.post("/conversations", createConversation);
router.get("/conversations/:conversationId/messages", getConversationMessages);
router.delete("/conversations/:conversationId", deleteConversation);
router.post("/feedback", submitFeedback);

export default router;

