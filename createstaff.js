// createStaff.mjs
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
dotenv.config();
import User from "./models/User.js"; // adjust path if needed

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

// Staff account details
const staffData = {
  fullName: "John Staff",
  email: "staff@example.com",
  password: "StaffPassword123",
  phone: "08012345678",
  role: "staff",
  subRole: "staff",
  isApproved: true,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const createStaff = async () => {
  try {
    const existing = await User.findOne({ email: staffData.email });
    if (existing) {
      console.log("Staff already exists:", existing.email);
      process.exit();
    }

    staffData.password = bcrypt.hashSync(staffData.password, 10);

    const staff = await User.create(staffData);
    console.log("Staff account created successfully!");
    console.log({
      name: staff.fullName,
      email: staff.email,
      password: "StaffPassword123",
    });
    process.exit();
  } catch (err) {
    console.error("Error creating staff:", err);
    process.exit(1);
  }
};

createStaff();
