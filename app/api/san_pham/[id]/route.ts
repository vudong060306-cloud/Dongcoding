import { connectDB } from '@/lib/mongodb';
import Product from '@/models/Product';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> | { id: string } }) {
  await connectDB();
  const { id } = await params;
  const product = await Product.findOne({ id }).lean();
  if (!product) return new Response(JSON.stringify({ error: 'Không tìm thấy sản phẩm' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  return new Response(JSON.stringify(product), { headers: { 'Content-Type': 'application/json' } });
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> | { id: string } }) {
  await connectDB();
  const { id } = await params;
  const body = await request.json();
  const product = await Product.findOneAndUpdate({ id }, body, { new: true }).lean();
  if (!product) return new Response(JSON.stringify({ error: 'Không tìm thấy sản phẩm' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  return new Response(JSON.stringify(product), { headers: { 'Content-Type': 'application/json' } });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> | { id: string } }) {
  await connectDB();
  const { id } = await params;
  const result = await Product.deleteOne({ id });
  if (result.deletedCount === 0) {
    return new Response(JSON.stringify({ error: 'Không tìm thấy sản phẩm' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  }
  return new Response(JSON.stringify({ ok: true }), { headers: { 'Content-Type': 'application/json' } });
}
