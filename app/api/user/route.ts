import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';

export async function GET(request: Request) {
  await connectDB();
  const url = new URL(request.url);
  const searchParams = url.searchParams;
  const filter: any = {};

  if (searchParams.get('email')) {
    filter.email = searchParams.get('email');
  }
  if (searchParams.get('id_user')) {
    filter.id_user = Number(searchParams.get('id_user'));
  }
  if (searchParams.get('id')) {
    filter.id = searchParams.get('id');
  }
  if (searchParams.get('mat_khau')) {
    filter.mat_khau = searchParams.get('mat_khau');
  }

  const users = await User.find(filter).lean();
  return new Response(JSON.stringify(users), { headers: { 'Content-Type': 'application/json' } });
}

export async function POST(request: Request) {
  await connectDB();
  const body = await request.json();
  const user = await User.create(body);
  return new Response(JSON.stringify(user), { status: 201, headers: { 'Content-Type': 'application/json' } });
}
