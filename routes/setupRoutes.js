import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { createStaff } from "../controllers/setupController.js";
const router = express.Router();

// Temporary route to create users
router.post("/create-staff", createStaff);
router.post("/create-user", async (req, res) => {
  try {
    const { name, email, password, role, subRole, isApproved } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "User already exists" });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      subRole,
      isApproved: isApproved || false
    });

    res.status(201).json({ message: "User created", user });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;
