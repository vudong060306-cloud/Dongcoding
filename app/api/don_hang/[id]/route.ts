import { connectDB } from '@/lib/mongodb';
import Order from '@/models/Order';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> | { id: string } }) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await request.json();
    const order = await Order.findOneAndUpdate({ id }, body, { new: true }).lean();
    if (!order) return new Response(JSON.stringify({ error: 'Không tìm thấy đơn hàng' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
    return new Response(JSON.stringify(order), { headers: { 'Content-Type': 'application/json' } });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error?.message ?? 'Server error' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> | { id: string } }) {
  try {
    await connectDB();
    const { id } = await params;
    const result = await Order.deleteOne({ id });
    if (result.deletedCount === 0) return new Response(JSON.stringify({ error: 'Không tìm thấy đơn hàng' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
    return new Response(JSON.stringify({ ok: true }), { headers: { 'Content-Type': 'application/json' } });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error?.message ?? 'Server error' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}

export { PUT as PATCH };
