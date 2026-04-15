import { connectDB } from '@/lib/mongodb';
import OrderDetail from '@/models/OrderDetail';

export async function GET(request: Request) {
  await connectDB();
  const url = new URL(request.url);
  const searchParams = url.searchParams;
  const filter: any = {};

  if (searchParams.get('id_donhang')) {
    filter.id_donhang = Number(searchParams.get('id_donhang'));
  }
  if (searchParams.get('id_ctdh')) {
    filter.id_ctdh = Number(searchParams.get('id_ctdh'));
  }

  const items = await OrderDetail.find(filter).lean();
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json' } });
}
