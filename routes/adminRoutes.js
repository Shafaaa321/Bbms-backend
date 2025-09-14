import express from 'express';
import {
  getDashboard,
  getHospitalsPendingApproval,
  approveHospital,
  getHospitalActivities,
  getRegisteredDonors,
  getDonationRecords,
  getAnalytics,
  getAuditLogs,
  getSettings,
  updateSettings
} from '../controllers/adminController.js';

import { protect, authorize } from '../middleware/authMiddleware.js';
import { createStaff, getStaff, deleteStaff } from "../controllers/adminController.js";

const router = express.Router();

// Admin dashboard
router.get('/dashboard', protect, authorize('admin'), getDashboard);

// Hospitals approval
router.get('/hospitals/pending', protect, authorize('admin'), getHospitalsPendingApproval);
router.put('/hospitals/:id/approve', protect, authorize('admin'), approveHospital);

// Hospital activities
router.get('/hospital-activities', protect, authorize('admin'), getHospitalActivities);

// Registered donors
router.get('/registered-donors', protect, authorize('admin'), getRegisteredDonors);

// Donation records
router.get('/donation-records', protect, authorize('admin'), getDonationRecords);

// Analytics
router.get('/analytics', protect, authorize('admin'), getAnalytics);

// Audit logs
router.get('/audit-logs', protect, authorize('admin'), getAuditLogs);

// Settings
router.get('/settings', protect, authorize('admin'), getSettings);
router.put('/settings', protect, authorize('admin'), updateSettings);

// Staff management
router.post("/staff", protect, authorize("admin"), createStaff);
router.get("/staff", protect, authorize("admin"), getStaff);
router.delete("/staff/:id", protect, authorize("admin"), deleteStaff);

export default router;
