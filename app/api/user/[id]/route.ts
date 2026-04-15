import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> | { id: string } }) {
  await connectDB();
  const { id } = await params;
  const body = await request.json();
  const user = await User.findOneAndUpdate({ id }, body, { new: true }).lean();
  if (!user) return new Response(JSON.stringify({ error: 'Không tìm thấy user' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  return new Response(JSON.stringify(user), { headers: { 'Content-Type': 'application/json' } });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> | { id: string } }) {
  await connectDB();
  const { id } = await params;
  const result = await User.deleteOne({ id });
  if (result.deletedCount === 0) return new Response(JSON.stringify({ error: 'Không tìm thấy user' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  return new Response(JSON.stringify({ ok: true }), { headers: { 'Content-Type': 'application/json' } });
}

export { PUT as PATCH };
