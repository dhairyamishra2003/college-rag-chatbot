import { Router } from "express";
import {
  uploadDocument,
  getDocuments,
  getDocumentById,
  updateDocument,
  processDocument,
  reprocessDocument,
  deleteDocument,
  summarizeDocument,
} from "../controllers/document.controller.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = Router();

router.use(authenticate);

router.get("/", getDocuments);
router.get("/:id", getDocumentById);

// Admin-only actions
router.post("/", requireAdmin, upload.single("file"), uploadDocument);
router.post("/upload", requireAdmin, upload.single("file"), uploadDocument);
router.put("/:id", requireAdmin, updateDocument);
router.post("/:id/summarize", requireAdmin, summarizeDocument);
router.post("/:id/process", requireAdmin, processDocument);
router.post("/:id/reprocess", requireAdmin, reprocessDocument);
router.delete("/:id", requireAdmin, deleteDocument);

export default router;

