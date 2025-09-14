import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

const router = express.Router();

// POST /api/setup/admin
router.post("/admin", async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    // check if admin already exists
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "Admin already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = new User({
      fullName,
      email,
      password: hashedPassword,
      role: "admin",
      subRole: "staff", // ✅ provide a valid enum value here
      isApproved: true,
    });

    await admin.save();
    res.status(201).json({ message: "Admin created successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;
