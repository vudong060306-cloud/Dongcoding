import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
  id_sp: { type: Number, required: true },
  id_dm: { type: Number, required: true },
  ten_sp: { type: String, required: true },
  hinh_anh: { type: String, required: false },
  mo_ta: { type: String, required: false },
  gia_ban: { type: Number, required: true },
  gia_goc: { type: Number, required: false },
  giam_gia: { type: Number, required: false },
  id: { type: String, required: false },
}, { timestamps: true });

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);
