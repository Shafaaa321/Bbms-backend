// controllers/authController.js
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";

// === Donor Registration ===
export const registerDonor = async (req, res) => {
  try {
    const { fullName, email, password, phone, bloodGroup } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "Email already registered" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const donor = new User({
      fullName,
      email,
      password: hashedPassword,
      phone,
      bloodGroup,
      role: "user",
      subRole: "donor",
    });

    await donor.save();
    res.status(201).json({ message: "Donor registered successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// === Hospital Registration (pending approval) ===
export const registerHospital = async (req, res) => {
  try {
    const { name, email, phone, type, address, license } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "Email already registered" });

    const hospital = new User({
      name,
      email,
      phone,
      type,
      address,
      license,
      role: "user",
      subRole: "receiver",
      isApproved: false, // admin must approve
    });

    await hospital.save();
    res.status(201).json({ message: "Hospital registered, pending approval" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// === Login ===
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.role === "user" && user.subRole === "receiver" && !user.isApproved) {
      return res.status(403).json({ message: "Hospital account not approved yet" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, role: user.role, subRole: user.subRole },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({ token, role: user.role, subRole: user.subRole });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// === Approve Hospital (send credentials) ===
export const approveHospital = async (req, res) => {
  try {
    const { id } = req.params;
    const hospital = await User.findById(id);
    if (!hospital) return res.status(404).json({ message: "Hospital not found" });

    if (hospital.role !== "user" || hospital.subRole !== "receiver") {
      return res.status(400).json({ message: "Not a hospital account" });
    }

    const plainPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    hospital.isApproved = true;
    hospital.password = hashedPassword;
    await hospital.save();

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: hospital.email,
      subject: "Hospital Account Approved",
      text: `Login Email: ${hospital.email}\nPassword: ${plainPassword}`,
    });

    res.status(200).json({ message: "Hospital approved and credentials sent" });
  } catch (error) {
    console.error("approveHospital error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
