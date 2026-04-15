import mongoose from 'mongoose';

const OrderDetailSchema = new mongoose.Schema({
  id_ctdh: { type: Number, required: true },
  id_donhang: { type: Number, required: true },
  id_sp: { type: Number, required: false },
  id_chitietsp: { type: Number, required: false },
  so_luong: { type: Number, required: true },
  gia_ban: { type: Number, required: true },
  id: { type: String, required: false },
}, { timestamps: true });

export default mongoose.models.OrderDetail || mongoose.model('OrderDetail', OrderDetailSchema);
