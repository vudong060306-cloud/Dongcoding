import { connectDB } from '@/lib/mongodb';
import Voucher from '@/models/Voucher';

export async function GET(request: Request) {
  await connectDB();
  const url = new URL(request.url);
  const searchParams = url.searchParams;
  const filter: any = {};

  if (searchParams.get('status')) {
    filter.status = searchParams.get('status');
  }
  if (searchParams.get('code')) {
    filter.code = searchParams.get('code');
  }

  const vouchers = await Voucher.find(filter).lean();
  return new Response(JSON.stringify(vouchers), { headers: { 'Content-Type': 'application/json' } });
}

export async function POST(request: Request) {
  await connectDB();
  const body = await request.json();
  const voucher = await Voucher.create(body);
  return new Response(JSON.stringify(voucher), { status: 201, headers: { 'Content-Type': 'application/json' } });
}
