import { connectDB } from '@/lib/mongodb';
import Category from '@/models/Category';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> | { id: string } }) {
  await connectDB();
  const { id } = await params;
  const category = await Category.findOne({ id }).lean();
  if (!category) return new Response(JSON.stringify({ error: 'Không tìm thấy danh mục' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  return new Response(JSON.stringify(category), { headers: { 'Content-Type': 'application/json' } });
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> | { id: string } }) {
  await connectDB();
  const { id } = await params;
  const body = await request.json();
  const category = await Category.findOneAndUpdate({ id }, body, { new: true }).lean();
  if (!category) return new Response(JSON.stringify({ error: 'Không tìm thấy danh mục' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  return new Response(JSON.stringify(category), { headers: { 'Content-Type': 'application/json' } });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> | { id: string } }) {
  await connectDB();
  const { id } = await params;
  const result = await Category.deleteOne({ id });
  if (result.deletedCount === 0) {
    return new Response(JSON.stringify({ error: 'Không tìm thấy danh mục' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  }
  return new Response(JSON.stringify({ ok: true }), { headers: { 'Content-Type': 'application/json' } });
}

export { PUT as PATCH };
