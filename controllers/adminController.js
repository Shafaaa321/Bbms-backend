// controllers/adminController.js
import User from "../models/User.js";
import Request from "../models/Request.js";
import Inventory from "../models/BloodInventory.js";
import AuditLog from "../models/AuditLog.js"; 
import nodemailer from "nodemailer";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

// 📩 Setup nodemailer transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ------------------ DASHBOARD ------------------
export const getDashboard = async (req, res) => {
  try {
    const totalHospitals = await User.countDocuments({ role: "hospital" });
    const totalDonors = await User.countDocuments({ role: "donor" });
    const totalRequests = await Request.countDocuments();
    const totalInventory = await Inventory.countDocuments();

    res.json({
      success: true,
      data: { totalHospitals, totalDonors, totalRequests, totalInventory },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching dashboard", error });
  }
};

// ------------------ HOSPITALS ------------------
export const getHospitalsPendingApproval = async (req, res) => {
  try {
    const hospitals = await User.find({ role: "hospital", isApproved: false });
    res.json({ success: true, data: hospitals });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching hospitals", error });
  }
};

export const approveHospital = async (req, res) => {
  try {
    const hospital = await User.findById(req.params.id);
    if (!hospital) return res.status(404).json({ success: false, message: "Hospital not found" });

    hospital.isApproved = true;

    // Generate random password
    const plainPassword = Math.random().toString(36).slice(-8);
    hospital.password = await bcrypt.hash(plainPassword, 10);

    await hospital.save();

    // Send email
    await transporter.sendMail({
      from: `"Blood Bank Admin" <${process.env.EMAIL_USER}>`,
      to: hospital.email,
      subject: "Hospital Account Approved",
      text: `Hello ${hospital.name},\n\nYour hospital account has been approved.\n\nLogin credentials:\nEmail: ${hospital.email}\nPassword: ${plainPassword}\n\nPlease change your password after logging in.`,
    });

    res.json({ success: true, message: "Hospital approved and credentials sent via email" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error approving hospital", error });
  }
};

export const getHospitalActivities = async (req, res) => {
  try {
    const requests = await Request.find()
      .populate("hospitalId", "name email hospitalType");
    res.json({ success: true, data: requests });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching hospital activities", error });
  }
};

// ------------------ DONORS ------------------
export const getRegisteredDonors = async (req, res) => {
  try {
    const donors = await User.find({ role: "donor" }).select("-password");
    res.json({ success: true, data: donors });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching donors", error });
  }
};

// ------------------ DONATION RECORDS ------------------
export const getDonationRecords = async (req, res) => {
  try {
    const donations = await Inventory.find()
      .populate("donorId", "name email bloodType"); // match your BloodInventory schema
    res.json({ success: true, data: donations });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching donation records", error });
  }
};

// ------------------ ANALYTICS ------------------
export const getAnalytics = async (req, res) => {
  try {
    res.json({ success: true, message: "Analytics data will be implemented here" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching analytics", error });
  }
};

// ------------------ AUDIT LOGS ------------------
export const getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 });
    res.json({ success: true, data: logs });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching audit logs", error });
  }
};

// ------------------ SETTINGS ------------------
export const getSettings = async (req, res) => {
  try {
    res.json({ success: true, data: { emailNotifications: true, autoApproveHospitals: false } });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching settings", error });
  }
};

export const updateSettings = async (req, res) => {
  try {
    const { emailNotifications, autoApproveHospitals } = req.body;
    res.json({ success: true, data: { emailNotifications, autoApproveHospitals } });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating settings", error });
  }
};

// ------------------ STAFF ------------------
export const createStaff = async (req, res) => {
  try {
    const { name, email } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ success: false, message: "Staff already exists" });

    const plainPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    const staff = new User({
      name,
      email,
      role: "staff",
      password: hashedPassword,
      isApproved: true,
    });

    await staff.save();

    await transporter.sendMail({
      from: `"Blood Bank Admin" <${process.env.EMAIL_USER}>`,
      to: staff.email,
      subject: "Staff Account Created",
      text: `Hello ${staff.name},\n\nYour staff account has been created.\nEmail: ${staff.email}\nPassword: ${plainPassword}`,
    });

    res.status(201).json({ success: true, message: "Staff created and credentials sent via email" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error creating staff", error });
  }
};

export const getStaff = async (req, res) => {
  try {
    const staff = await User.find({ role: "staff" }).select("-password");
    res.json({ success: true, data: staff });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching staff", error });
  }
};

export const deleteStaff = async (req, res) => {
  try {
    const staff = await User.findById(req.params.id);
    if (!staff) return res.status(404).json({ success: false, message: "Staff not found" });

    await staff.deleteOne();
    res.json({ success: true, message: "Staff deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error deleting staff", error });
  }
};
