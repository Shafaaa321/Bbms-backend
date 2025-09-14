// controllers/donorController.js
import Donation from '../models/Donation.js';
import Notifications from '../models/Notifications.js';
import User from '../models/User.js';

// ===================== DONOR DASHBOARD =====================
export const getDashboard = async (req, res) => {
  try {
    const donorId = req.user._id; // JWT authenticated user
    const totalDonations = await Donation.countDocuments({ donor: donorId });
    const lastDonation = await Donation.findOne({ donor: donorId }).sort({ date: -1 });

    res.json({
      totalDonations,
      lastDonation,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ===================== DONATION HISTORY =====================
export const getHistory = async (req, res) => {
  try {
    const donorId = req.user._id;
    const history = await Donation.find({ donor: donorId }).sort({ date: -1 });
    res.json({ history });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ===================== REQUEST TO DONATE =====================
export const requestToDonate = async (req, res) => {
  try {
    const donorId = req.user._id; // from JWT
    const { preferredDate, preferredLocation, availabilityNote } = req.body;

    if (!preferredDate || !preferredLocation || !availabilityNote) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const newDonation = await Donation.create({
      donor: donorId,
      preferredDate,
      preferredLocation,
      availabilityNote,
      status: 'Pending',
      date: new Date(),
    });

    res.status(201).json({ message: 'Donation request submitted', newDonation });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ===================== DONOR NOTIFICATIONS =====================
export const getNotifications = async (req, res) => {
  try {
    const donorId = req.user._id; // <- taken directly from JWT
    const notifications = await Notifications.find({ user: donorId }).sort({ date: -1 });
    res.json({ notifications });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

