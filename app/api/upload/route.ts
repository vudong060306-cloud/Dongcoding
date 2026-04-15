import { promises as fs } from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get('file');

  if (!(file instanceof File)) {
    return NextResponse.json({ message: 'Vui lòng chọn file ảnh.' }, { status: 400 });
  }

  if (!file.type.startsWith('image/')) {
    return NextResponse.json({ message: 'Chỉ chấp nhận file ảnh.' }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const imagesDir = path.join(process.cwd(), 'public', 'images');
  await fs.mkdir(imagesDir, { recursive: true });

  const safeName = `${Date.now()}-${file.name.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-_.]/g, '')}`;
  const filePath = path.join(imagesDir, safeName);
  await fs.writeFile(filePath, buffer);

  return NextResponse.json({ url: `/images/${safeName}` });
}
