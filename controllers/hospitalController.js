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
    const hospitalId = req.user.id || req.user._id; // fallback if id is undefined
    console.log('Hospital ID:', hospitalId);
    console.log('Request body:', req.body);

    const { bloodType, units, urgency } = req.body;

    // Validation
    if (!bloodType || units === undefined || !urgency) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const unitsNum = Number(units);
    if (isNaN(unitsNum) || unitsNum < 1) {
      return res.status(400).json({ message: 'Units must be a positive number' });
    }

    if (!["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].includes(bloodType)) {
      return res.status(400).json({ message: 'Invalid bloodType' });
    }

    if (!["low", "medium", "high"].includes(urgency.toLowerCase())) {
      return res.status(400).json({ message: 'Invalid urgency' });
    }

    const newRequest = await Request.create({
      hospital: hospitalId,
      bloodType,
      units: unitsNum,
      urgency: urgency.toLowerCase(),
      status: "pending",
    });

    // Notification
    await Notifications.create({
      user: hospitalId,
      message: `New blood request submitted: ${unitsNum} units of ${bloodType}`,
    });

    res.status(201).json({ message: 'Blood request submitted', newRequest });
  } catch (err) {
    console.error('RequestBlood Error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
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
