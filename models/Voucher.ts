import mongoose from 'mongoose';

const VoucherSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  type: { type: String, required: true },
  value: { type: Number, required: true },
  minOrder: { type: Number, required: false },
  expiresAt: { type: String, required: false },
  status: { type: String, required: false, default: 'active' },
  description: { type: String, required: false },
  id: { type: String, required: false },
}, { timestamps: true });

export default mongoose.models.Voucher || mongoose.model('Voucher', VoucherSchema);
