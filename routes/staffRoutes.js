import express from "express";
import {
  getDashboard,
  getDonationRequests,
  getBloodRequests,
  createAppointment,
  updateAppointment,
  getNotifications
} from "../controllers/staffController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Staff Dashboard
router.get("/dashboard/:id", protect, authorize("staff"), getDashboard);

// Donation Requests
router.get("/donation-requests", protect, authorize("staff"), getDonationRequests);

// Blood Requests
router.get("/blood-requests", protect, authorize("staff"), getBloodRequests);

// Create Appointment
router.post("/appointments", protect, authorize("staff"), createAppointment);

// Update Appointment
router.put("/appointments/:id", protect, authorize("staff"), updateAppointment);

// Staff Notifications
router.get("/notifications/:id", protect, authorize("staff"), getNotifications);

export default router;
