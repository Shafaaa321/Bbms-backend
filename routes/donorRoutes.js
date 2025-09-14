import express from 'express';
import { getDashboard, getHistory, requestToDonate, getNotifications } from '../controllers/donorController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Donor Dashboard
router.get('/dashboard', protect, authorize('donor'), getDashboard);

// Donation History
router.get('/history', protect, authorize('donor'), getHistory);

// Request to Donate
router.post('/request-donate', protect, authorize('donor'), requestToDonate);

// Donor Notifications
router.get('/notifications', protect, authorize('donor'), getNotifications);

export default router;
