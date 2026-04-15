import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const userCookie = request.cookies.get('torano_user')?.value;
  if (!userCookie) return NextResponse.redirect(new URL('/login', request.url));

  try {
    const parsed = JSON.parse(decodeURIComponent(userCookie));
    if (parsed.vai_tro !== 'admin') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  } catch {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
