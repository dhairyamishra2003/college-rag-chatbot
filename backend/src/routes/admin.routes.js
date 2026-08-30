import { Router } from "express";
import { getDashboardStats, getAnalytics } from "../controllers/admin.controller.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.use(authenticate, requireAdmin);
router.get("/stats", getDashboardStats);
router.get("/analytics", getAnalytics);

export default router;

