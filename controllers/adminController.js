// controllers/adminController.js
import User from "../models/User.js";
import Request from "../models/Request.js";
import Inventory from "../models/BloodInventory.js";
import AuditLog from "../models/AuditLog.js"; // make sure you create this model
import nodemailer from "nodemailer";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

// 📩 Setup nodemailer transporter
const transporter = nodemailer.createTransport({
  service: "gmail", // you can change to Outlook, SendGrid, etc.
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ✅ Admin Dashboard Summary
export const getDashboard = async (req, res) => {
  try {
    const totalHospitals = await User.countDocuments({ role: "hospital" });
    const totalDonors = await User.countDocuments({ role: "donor" });
    const totalRequests = await Request.countDocuments();
    const totalInventory = await Inventory.countDocuments();

    res.json({
      totalHospitals,
      totalDonors,
      totalRequests,
      totalInventory,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching dashboard", error });
  }
};

// ✅ Get Hospitals Pending Approval
export const getHospitalsPendingApproval = async (req, res) => {
  try {
    const hospitals = await User.find({
      role: "hospital",
      isApproved: false,
    });
    res.json(hospitals);
  } catch (error) {
    res.status(500).json({ message: "Error fetching hospitals", error });
  }
};

// ✅ Approve Hospital & Send Login Credentials
export const approveHospital = async (req, res) => {
  try {
    const hospital = await User.findById(req.params.id);
    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found" });
    }

    hospital.isApproved = true;

    // Generate a random password
    const plainPassword = Math.random().toString(36).slice(-8);
    hospital.password = await bcrypt.hash(plainPassword, 10);

    await hospital.save();

    // Send email with login details
    await transporter.sendMail({
      from: `"Blood Bank Admin" <${process.env.EMAIL_USER}>`,
      to: hospital.email,
      subject: "Hospital Account Approved",
      text: `Hello ${hospital.name},\n\nYour hospital account has been approved.\n\nLogin credentials:\nEmail: ${hospital.email}\nPassword: ${plainPassword}\n\nPlease change your password after logging in.`,
    });

    res.json({ message: "Hospital approved and credentials sent via email" });
  } catch (error) {
    res.status(500).json({ message: "Error approving hospital", error });
  }
};

// ✅ Hospital Activities (requests + inventory updates)
export const getHospitalActivities = async (req, res) => {
  try {
    const requests = await Request.find().populate("hospital", "name email");
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: "Error fetching hospital activities", error });
  }
};

// ✅ Registered Donors
export const getRegisteredDonors = async (req, res) => {
  try {
    const donors = await User.find({ role: "donor" }).select("-password");
    res.json(donors);
  } catch (error) {
    res.status(500).json({ message: "Error fetching donors", error });
  }
};

// ✅ Donation Records
export const getDonationRecords = async (req, res) => {
  try {
    const donations = await Inventory.find().populate("donor", "name email");
    res.json(donations);
  } catch (error) {
    res.status(500).json({ message: "Error fetching donation records", error });
  }
};

// ✅ Analytics (placeholder)
export const getAnalytics = async (req, res) => {
  try {
    res.json({
      message: "Analytics data will be implemented here",
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching analytics", error });
  }
};

// ✅ Audit Logs
export const getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: "Error fetching audit logs", error });
  }
};

// ✅ Get Settings
export const getSettings = async (req, res) => {
  try {
    res.json({
      emailNotifications: true,
      autoApproveHospitals: false,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching settings", error });
  }
};

// ✅ Update Settings
export const updateSettings = async (req, res) => {
  try {
    const { emailNotifications, autoApproveHospitals } = req.body;
    // save to DB later if needed
    res.json({ emailNotifications, autoApproveHospitals });
  } catch (error) {
    res.status(500).json({ message: "Error updating settings", error });
  }
};

// ✅ Create Staff & Send Login Details
export const createStaff = async (req, res) => {
  try {
    const { name, email, role } = req.body; // role = "staff"

    // Check if staff already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Staff with this email already exists" });
    }

    // Generate random password
    const plainPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    const newStaff = new User({
      name,
      email,
      role: role || "staff",
      password: hashedPassword,
      isApproved: true, // Staff are auto-approved by admin
    });

    await newStaff.save();

    // Send credentials via email
    await transporter.sendMail({
      from: `"Blood Bank Admin" <${process.env.EMAIL_USER}>`,
      to: newStaff.email,
      subject: "Staff Account Created",
      text: `Hello ${newStaff.name},\n\nYour staff account has been created.\n\nLogin credentials:\nEmail: ${newStaff.email}\nPassword: ${plainPassword}\n\nPlease change your password after logging in.`,
    });

    res.status(201).json({ message: "Staff created and credentials sent via email" });
  } catch (error) {
    res.status(500).json({ message: "Error creating staff", error });
  }
};

// ✅ Get All Staff
export const getStaff = async (req, res) => {
  try {
    const staff = await User.find({ role: "staff" }).select("-password");
    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: "Error fetching staff", error });
  }
};

// ✅ Delete Staff
export const deleteStaff = async (req, res) => {
  try {
    const staff = await User.findById(req.params.id);
    if (!staff) {
      return res.status(404).json({ message: "Staff not found" });
    }

    await staff.deleteOne();

    res.json({ message: "Staff account deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting staff", error });
  }
};
