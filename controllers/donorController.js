// controllers/donorController.js
import Donation from '../models/Donation.js';
import Notifications from '../models/Notifications.js';
import User from '../models/User.js';

// ===================== DONOR DASHBOARD =====================
export const getDashboard = async (req, res) => {
  try {
    const donorId = req.user._id; // from JWT
    const totalDonations = await Donation.countDocuments({ donorId });
    const lastDonation = await Donation.findOne({ donorId }).sort({ date: -1 });

    res.json({
      success: true,
      data: {
        totalDonations,
        lastDonation,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ===================== DONATION HISTORY =====================
export const getHistory = async (req, res) => {
  try {
    const donorId = req.user._id;
    const history = await Donation.find({ donorId })
      .sort({ date: -1 })
      .populate('donorId', 'name email bloodType');
    
    res.json({ success: true, data: history });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ===================== REQUEST TO DONATE =====================
export const requestToDonate = async (req, res) => {
  try {
    const donorId = req.user._id;
    const { preferredDate, preferredLocation, availabilityNote } = req.body;

    if (!preferredDate || !preferredLocation || !availabilityNote) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const newDonation = await Donation.create({
      donorId,
      preferredDate,
      preferredLocation,
      availabilityNote,
      status: 'Pending',
      date: new Date(),
    });

    res.status(201).json({ success: true, message: 'Donation request submitted', data: newDonation });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ===================== DONOR NOTIFICATIONS =====================
export const getNotifications = async (req, res) => {
  try {
    const donorId = req.user._id;
    const notifications = await Notifications.find({ userId: donorId }).sort({ date: -1 });
    res.json({ success: true, data: notifications });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};
