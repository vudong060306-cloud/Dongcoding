import mongoose from 'mongoose';

const OrderSchema = new mongoose.Schema({
  id_donhang: { type: Number, required: true },
  id_user: { type: Number, required: true },
  ngay_dat: { type: String, required: false },
  tong_tien: { type: Number, required: false },
  dia_chi_nhan: { type: String, required: false },
  sdt_nhan: { type: String, required: false },
  trang_thai: { type: String, required: false },
  note: { type: String, required: false },
  cancel_request: { type: Boolean, required: false },
  cancel_prev_status: { type: String, required: false },
  cancel_note: { type: String, required: false },
  id: { type: String, required: false },
}, { timestamps: true });

export default mongoose.models.Order || mongoose.model('Order', OrderSchema);
