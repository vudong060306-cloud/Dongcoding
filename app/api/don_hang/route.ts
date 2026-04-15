import { connectDB } from '@/lib/mongodb';
import Order from '@/models/Order';

export async function GET(request: Request) {
  try {
    await connectDB();
    const url = new URL(request.url);
    const searchParams = url.searchParams;
    const filter: any = {};

    if (searchParams.get('id_user')) {
      filter.id_user = Number(searchParams.get('id_user'));
    }
    if (searchParams.get('id_donhang')) {
      filter.id_donhang = Number(searchParams.get('id_donhang'));
    }
    if (searchParams.get('id')) {
      filter.id = searchParams.get('id');
    }

    const orders = await Order.find(filter).lean();
    return new Response(JSON.stringify(orders), { headers: { 'Content-Type': 'application/json' } });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error?.message ?? 'Server error' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}

export async function POST(request: Request) {
  try {
    await connectDB();
    const body = await request.json();
    const order = await Order.create(body);
    return new Response(JSON.stringify(order), { status: 201, headers: { 'Content-Type': 'application/json' } });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error?.message ?? 'Server error' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}
