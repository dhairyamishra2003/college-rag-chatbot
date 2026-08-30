import { Router } from "express";
import {
  getCollections,
  createCollection,
  updateCollection,
  deleteCollection,
} from "../controllers/collection.controller.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();

// Publicly readable for students/homepage
router.get("/", getCollections);

// Admin-only management
router.post("/", authenticate, requireAdmin, createCollection);
router.put("/:id", authenticate, requireAdmin, updateCollection);
router.delete("/:id", authenticate, requireAdmin, deleteCollection);

export default router;
