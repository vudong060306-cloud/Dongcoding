import { connectDB } from '@/lib/mongodb';
import Product from '@/models/Product';

export async function GET(request: Request) {
  await connectDB();
  const url = new URL(request.url);
  const searchParams = url.searchParams;

  const filter: any = {};
  const id_sp = searchParams.get('id_sp');
  const id_dm = searchParams.get('id_dm');
  const q = searchParams.get('q');

  if (id_sp) filter.id_sp = Number(id_sp);
  if (id_dm) filter.id_dm = Number(id_dm);
  if (q) filter.ten_sp = { $regex: q, $options: 'i' };

  const products = await Product.find(filter).lean();
  return new Response(JSON.stringify(products), { headers: { 'Content-Type': 'application/json' } });
}

export async function POST(request: Request) {
  await connectDB();
  const body = await request.json();
  const product = await Product.create(body);
  return new Response(JSON.stringify(product), { status: 201, headers: { 'Content-Type': 'application/json' } });
}
