import User from "../models/User.js";
import DonationRequest from "../models/Donation.js";
import Request from "../models/Request.js";
import Notifications from "../models/Notifications.js";
import Appointment from "../models/Appointment.js";

// Staff Dashboard
export const getDashboard = async (req, res) => {
  try {
    const totalDonors = await User.countDocuments({ subRole: "donor" });
    const pendingDonations = await DonationRequest.countDocuments({ status: "pending" });
    const pendingBloodRequests = await Request.countDocuments({ status: "pending" });

    res.json({
      success: true,
      data: { totalDonors, pendingDonations, pendingBloodRequests },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};

// Donation Requests
export const getDonationRequests = async (req, res) => {
  try {
    const donations = await DonationRequest.find({ status: "pending" })
      .populate("donorId", "name email bloodType");
    res.json({ success: true, data: donations });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};

// Blood Requests
export const getBloodRequests = async (req, res) => {
  try {
    const requests = await Request.find({ status: "pending" })
      .populate({
        path: "hospitalId",
        select: "name email hospitalType",
        strictPopulate: false
      });
    res.json({ success: true, data: requests });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};

// Create Appointment
export const createAppointment = async (req, res) => {
  try {
    const { donorId, date, time } = req.body;

    const appointment = new Appointment({
      donorId,
      staffId: req.user._id,
      date,
      time,
      status: "scheduled",
    });

    await appointment.save();

    res.status(201).json({
      success: true,
      message: "Appointment created",
      data: appointment,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};

// Update Appointment
export const updateAppointment = async (req, res) => {
  try {
    const { status } = req.body;

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ success: false, message: "Appointment not found" });
    }

    if (appointment.staffId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    appointment.status = status;
    await appointment.save();

    res.json({
      success: true,
      message: "Appointment updated",
      data: appointment,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};

// Staff Notifications
export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notifications.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: notifications });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};
