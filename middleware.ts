import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const secretKey = process.env.JWT_SECRET || 'super_secret_hackathon_key_do_not_use_in_prod';
const key = new TextEncoder().encode(secretKey);

export async function middleware(request: NextRequest) {
  const isSimulatorRoute = request.nextUrl.pathname.startsWith('/simulator');
  
  if (isSimulatorRoute) {
    const token = request.cookies.get('auth_session')?.value;
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    try {
      await jwtVerify(token, key, { algorithms: ['HS256'] });
    } catch (e) {
      // Invalid or expired token
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/simulator/:path*'],
};
