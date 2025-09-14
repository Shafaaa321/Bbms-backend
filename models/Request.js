// models/request.js
import mongoose from "mongoose";

const requestSchema = new mongoose.Schema(
  {
    hospital: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    bloodType: {
      type: String,
      required: true,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    },
    units: {
      type: Number,
      required: true,
      min: 1,
    },
    urgency: {
      type: String,
      enum: ["low", "medium", "high"], // ✅ lowercase values
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"], // ✅ lowercase values
      default: "pending",
    },
  },
  { timestamps: true }
);

// Avoid OverwriteModelError when hot-reloading with nodemon
const Request =
  mongoose.models.Request || mongoose.model("Request", requestSchema);

export default Request;
