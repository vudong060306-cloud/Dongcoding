import { connectDB } from '@/lib/mongodb';
import Voucher from '@/models/Voucher';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> | { id: string } }) {
  await connectDB();
  const { id } = await params;
  const body = await request.json();
  const voucher = await Voucher.findOneAndUpdate({ id }, body, { new: true }).lean();
  if (!voucher) return new Response(JSON.stringify({ error: 'Không tìm thấy voucher' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  return new Response(JSON.stringify(voucher), { headers: { 'Content-Type': 'application/json' } });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> | { id: string } }) {
  await connectDB();
  const { id } = await params;
  const result = await Voucher.deleteOne({ id });
  if (result.deletedCount === 0) return new Response(JSON.stringify({ error: 'Không tìm thấy voucher' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  return new Response(JSON.stringify({ ok: true }), { headers: { 'Content-Type': 'application/json' } });
}

export { PUT as PATCH };
