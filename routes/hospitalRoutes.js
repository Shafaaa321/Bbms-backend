// routes/hospitalRoutes.js
import express from "express";
import {
  getDashboard,
  requestBlood,
  getBloodInventory,
  getRequestStatus,
  getNotifications,
} from "../controllers/hospitalController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// All hospital routes require authentication + must be hospital role
router.use(protect, authorize("receiver"));

// ===================== ROUTES =====================

// Hospital Dashboard
router.get("/dashboard", getDashboard);

// Request Blood
router.post("/request-blood", requestBlood);

// Get Blood Inventory
router.get("/inventory", getBloodInventory);

// Get Request Status
router.get("/requests", getRequestStatus);

// Get Notifications
router.get("/notifications", getNotifications);

export default router;
