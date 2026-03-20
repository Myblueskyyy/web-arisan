import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Protected paths
  const isProtectedAdminRoute = path.startsWith('/admin') && path !== '/admin/login';

  const session = request.cookies.get('admin_session')?.value;

  if (isProtectedAdminRoute && !session) {
    // Redirect unauthenticated users to login page
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  if (path === '/admin/login' && session) {
    // Redirect authenticated users away from login
    return NextResponse.redirect(new URL('/admin', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
