import mongoose from 'mongoose';

const CategorySchema = new mongoose.Schema({
  id_dm: { type: Number, required: true },
  name: { type: String, required: true },
  id: { type: String, required: false },
}, { timestamps: true });

export default mongoose.models.Category || mongoose.model('Category', CategorySchema);
