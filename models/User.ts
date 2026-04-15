import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  id_user: { type: Number, required: true },
  ho_ten: { type: String, required: true },
  sdt: { type: String, required: false },
  email: { type: String, required: true, unique: true },
  mat_khau: { type: String, required: true },
  vai_tro: { type: String, required: false },
  id: { type: String, required: false },
}, { timestamps: true });

export default mongoose.models.User || mongoose.model('User', UserSchema);
