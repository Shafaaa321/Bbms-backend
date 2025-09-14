// models/User.js
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    // Common fields
    fullName: { type: String }, // donor or hospital name
    email: { type: String, required: true, unique: true },
    password: { type: String }, // required only for donor/admin
    phone: { type: String },

    // Role management
    role: {
      type: String,
      enum: ['admin', 'staff', 'user'],
      required: true,
    },
    subRole: {
  type: String,
  enum: ['donor', 'receiver', 'staff'],
  default: function () {
    if (this.role === 'staff') return 'staff';   // auto-assign staff
    return null;                                 // leave others null
  },
},


    // Donor-specific
    bloodGroup: { type: String }, // for donors

    // Hospital-specific
    hospitalType: { type: String, enum: ['Private', 'Government'] }, // hospital type
    address: { type: String },
    license: { type: String }, // hospital license number/file

    // Approval & status
    isApproved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
