// controllers/hospitalController.js
import User from '../models/User.js';
import Request from '../models/Request.js';
import BloodInventory from '../models/BloodInventory.js';
import Notifications from '../models/Notifications.js';

// ===================== HOSPITAL DASHBOARD =====================
export const getDashboard = async (req, res) => {
  try {
    const hospitalId = req.user.id; // use JWT user ID
    const hospital = await User.findById(hospitalId);

    if (!hospital) return res.status(404).json({ message: 'Hospital not found' });

    const requests = await Request.find({ hospital: hospitalId });
    const inventory = await BloodInventory.find({ hospital: hospitalId });

    // latest 5 requests
    const recentRequests = await Request.find({ hospital: hospitalId })
      .sort({ createdAt: -1 })
      .limit(5);

    const totalInventory = inventory.reduce((sum, item) => sum + item.quantity, 0);

    res.json({
      hospital,
      totalRequests: requests.length,
      totalInventory,
      recentRequests,
    });
  } catch (err) {
    console.error('Dashboard Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ===================== REQUEST BLOOD =====================
export const requestBlood = async (req, res) => {
  try {
    const hospitalId = req.user.id;
    const { bloodGroup, quantity, urgency } = req.body;

    if (!bloodGroup || !quantity || !urgency) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const newRequest = await Request.create({
      hospital: hospitalId,
      bloodGroup,
      quantity,
      urgency,
      status: 'pending',
    });

    // Add notification for hospital
    await Notifications.create({
      user: hospitalId,
      message: `New blood request submitted: ${quantity} units of ${bloodGroup}`,
    });

    res.status(201).json({ message: 'Blood request submitted', newRequest });
  } catch (err) {
    console.error('RequestBlood Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ===================== BLOOD INVENTORY =====================
export const getBloodInventory = async (req, res) => {
  try {
    const hospitalId = req.user.id;
    const inventory = await BloodInventory.find({ hospital: hospitalId });
    res.json({ inventory });
  } catch (err) {
    console.error('Inventory Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ===================== REQUEST STATUS =====================
export const getRequestStatus = async (req, res) => {
  try {
    const hospitalId = req.user.id;
    const requests = await Request.find({ hospital: hospitalId }).sort({ createdAt: -1 });
    res.json({ requests });
  } catch (err) {
    console.error('RequestStatus Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ===================== HOSPITAL NOTIFICATIONS =====================
export const getNotifications = async (req, res) => {
  try {
    const hospitalId = req.user.id;
    const notifications = await Notifications.find({ user: hospitalId }).sort({ createdAt: -1 });
    res.json({ notifications });
  } catch (err) {
    console.error('Notifications Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
