import express from "express";
import cors from "cors";
import path from "path";
import { env } from "./config/env.js";

// Routes
import authRoutes from "./routes/auth.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import documentRoutes from "./routes/document.routes.js";
import collectionRoutes from "./routes/collection.routes.js";
import adminRoutes from "./routes/admin.routes.js";

const app = express();

app.use(cors({ origin: "*", credentials: true }));
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));

// Static uploads serving
app.use("/uploads", express.static(path.resolve(env.uploadDir || "./uploads")));

// Health checks
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", service: "College RAG API", timestamp: new Date() });
});

app.use("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", service: "College RAG API", timestamp: new Date() });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/collections", collectionRoutes);
app.use("/api/admin", adminRoutes);

// Aliases for direct endpoint matching with specification
app.use("/api/conversations", (req, res, next) => {
  req.url = "/conversations" + (req.url === "/" ? "" : req.url);
  chatRoutes(req, res, next);
});
app.use("/api/messages/:id/feedback", (req, res, next) => {
  req.body = req.body || {};
  req.body.messageId = req.params.id;
  req.url = "/feedback";
  chatRoutes(req, res, next);
});


app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.url} not found` });
});

app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal server error";
  console.error("API Error:", err);
  res.status(statusCode).json({ message });
});

export default app;
