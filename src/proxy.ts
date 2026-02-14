import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from './lib/auth';

export async function proxy(request: NextRequest) {
  const session = await auth();
  const { pathname } = request.nextUrl;

  // Public routes that don't require authentication
  const publicRoutes = ['/login', '/api/auth'];
  const isPublicRoute = publicRoutes.some((route) => pathname.startsWith(route));

  // If accessing a public route, allow
  if (isPublicRoute) {
    return NextResponse.next();
  }

  // If not authenticated, redirect to login
  if (!session?.user) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(url);
  }

  // Check role-based access for dashboard routes
  if (pathname.startsWith('/dashboard') || pathname.startsWith('/(dashboard)')) {
    const userRole = session.user.role;
    if (userRole !== 'ADMIN' && userRole !== 'MANAGER') {
      // Field workers can't access dashboard
      return NextResponse.redirect(new URL('/scan', request.url));
    }
  }

  // For mobile routes, check if user has approved device
  if (pathname.startsWith('/scan') || pathname.startsWith('/activity') || pathname.startsWith('/(mobile)')) {
    // Device check will be done client-side or in API routes
    // For now, just allow authenticated users
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public folder)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\..*|api/auth).*)',
  ],
};
