import mongoose from 'mongoose';

const hospitalAppSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  type: String,
  address: String,
  licenseFile: String,
  status: { type: String, enum: ['pending','approved','rejected'], default: 'pending' }
}, { timestamps: true });

export default mongoose.model('HospitalApplication', hospitalAppSchema);
