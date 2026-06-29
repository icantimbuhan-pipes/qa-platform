import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// All other paths are protected by default — add to this list to make a route public.
const PUBLIC_PATHS = ['/login', '/unauthorized'];

export function middleware(request: NextRequest): NextResponse {
  const token = request.cookies.get('qa_token')?.value;
  const { pathname } = request.nextUrl;

  const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + '/'));
  const isLoginPage = pathname === '/login' || pathname.startsWith('/login/');

  if (!isPublic && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (isLoginPage && token) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
