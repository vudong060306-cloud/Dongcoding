import { connectDB } from '@/lib/mongodb';
import Review from '@/models/Review';

export async function GET(request: Request) {
  await connectDB();
  const url = new URL(request.url);
  const searchParams = url.searchParams;
  const filter: any = {};

  if (searchParams.get('id_sp')) {
    filter.id_sp = Number(searchParams.get('id_sp'));
  }
  if (searchParams.get('status')) {
    filter.status = searchParams.get('status');
  }

  const reviews = await Review.find(filter).lean();
  return new Response(JSON.stringify(reviews), { headers: { 'Content-Type': 'application/json' } });
}

export async function DELETE(request: Request) {
  const url = new URL(request.url);
  const searchParams = url.searchParams;
  const id = searchParams.get('id');

  if (!id) {
    return new Response(JSON.stringify({ error: 'Thiếu id review' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  await connectDB();
  const review = await Review.findOneAndUpdate({ id }, { status: 'deleted' }, { new: true }).lean();
  if (!review) {
    return new Response(JSON.stringify({ error: 'Không tìm thấy review' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  }

  return new Response(JSON.stringify({ ok: true, review }), { headers: { 'Content-Type': 'application/json' } });
}

export async function POST(request: Request) {
  await connectDB();
  const body = await request.json();
  const requiredFields = ['id_user', 'userName', 'id_sp', 'rating', 'content'];

  if (!requiredFields.every(field => body[field] !== undefined && body[field] !== null && body[field] !== '')) {
    return new Response(JSON.stringify({ error: 'Dữ liệu đánh giá không hợp lệ' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  const review = await Review.create({
    ...body,
    id_user: Number(body.id_user),
    id_sp: Number(body.id_sp),
    rating: Number(body.rating),
    images: Array.isArray(body.images) ? body.images : [],
    created_at: body.created_at || new Date().toISOString(),
    status: body.status || 'active',
  });

  return new Response(JSON.stringify({ ok: true, review }), { status: 201, headers: { 'Content-Type': 'application/json' } });
}
