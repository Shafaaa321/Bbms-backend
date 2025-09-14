import User from "../models/User.js";
import bcrypt from "bcryptjs";

export const createStaff = async (req, res) => {
  try {
    const { email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const staff = await User.create({
      email,
      password: hashedPassword,
      role: "user",
      subRole: "staff",
      isApproved: true
    });

    res.status(201).json({ success: true, message: "Staff created", staff });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};
