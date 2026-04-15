import mongoose from 'mongoose';

const ProductDetailSchema = new mongoose.Schema({
  id_chitietsp: { type: Number, required: true },
  id_sp: { type: Number, required: true },
  size: { type: String, required: false },
  gia_ban: { type: Number, required: true },
  so_luong_kho: { type: Number, required: false },
  mau_sac: { type: String, required: false },
  id: { type: String, required: false },
}, { timestamps: true });

export default mongoose.models.ProductDetail || mongoose.model('ProductDetail', ProductDetailSchema);
