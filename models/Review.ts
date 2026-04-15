import mongoose from 'mongoose';

const ReviewSchema = new mongoose.Schema({
  id_user: { type: Number, required: true },
  userName: { type: String, required: true },
  id_sp: { type: Number, required: true },
  rating: { type: Number, required: true },
  content: { type: String, required: true },
  images: { type: [String], default: [] },
  video: { type: String, required: false },
  created_at: { type: String, required: false },
  status: { type: String, required: false, default: 'active' },
  id: { type: String, required: false },
}, { timestamps: true });

export default mongoose.models.Review || mongoose.model('Review', ReviewSchema);
