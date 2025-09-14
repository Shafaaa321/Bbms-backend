// models/Activity.js
import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  hospital: { type: String, required: true },
  activity: { type: String, required: true },
  date: { type: Date, default: Date.now },
  status: { type: String, default: 'Pending' },
});

const Activity = mongoose.model('Activity', activitySchema);
export default Activity;
