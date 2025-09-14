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

// All staff routes require authentication + staff role
router.use(protect, authorize("staff"));

// Staff Dashboard
router.get("/dashboard", getDashboard);

// Donation Requests
router.get("/donation-requests", getDonationRequests);

// Blood Requests
router.get("/blood-requests", getBloodRequests);

// Create Appointment
router.post("/appointments", createAppointment);

// Update Appointment
router.put("/appointments/:id", updateAppointment);

// Staff Notifications
router.get("/notifications", getNotifications);

export default router;
