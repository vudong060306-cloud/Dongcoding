import { connectDB } from '@/lib/mongodb';
import ProductDetail from '@/models/ProductDetail';

export async function GET(request: Request) {
  await connectDB();
  const url = new URL(request.url);
  const searchParams = url.searchParams;
  const filter: any = {};

  if (searchParams.get('id_sp')) {
    filter.id_sp = Number(searchParams.get('id_sp'));
  }
  if (searchParams.get('id_chitietsp')) {
    filter.id_chitietsp = Number(searchParams.get('id_chitietsp'));
  }

  const details = await ProductDetail.find(filter).lean();
  return new Response(JSON.stringify(details), { headers: { 'Content-Type': 'application/json' } });
}
