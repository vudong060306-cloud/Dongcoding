import { connectDB } from '@/lib/mongodb';
import Category from '@/models/Category';

export async function GET() {
  await connectDB();
  const categories = await Category.find({}).lean();
  return new Response(JSON.stringify(categories), { headers: { 'Content-Type': 'application/json' } });
}

export async function POST(request: Request) {
  await connectDB();
  const body = await request.json();
  const category = await Category.create(body);
  return new Response(JSON.stringify(category), { status: 201, headers: { 'Content-Type': 'application/json' } });
}
