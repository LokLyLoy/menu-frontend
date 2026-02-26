import { NextResponse } from 'next/server';

export function middleware(request) {
  const { pathname } = request.nextUrl;
  
  // Check if the request is for an admin route
  if (pathname.startsWith('/admin')) {
    // Skip middleware for login page to avoid redirect loops
    if (pathname === '/admin/login') {
      return NextResponse.next();
    }
    
    // Get the admin token from cookies or headers
    const adminToken = request.cookies.get('adminToken')?.value || 
                      request.headers.get('authorization')?.replace('Bearer ', '');
    
    // If no token found, redirect to login
    if (!adminToken) {
      const loginUrl = new URL('/admin/login', request.url);
      return NextResponse.redirect(loginUrl);
    }
    
    // You can add additional token validation here if needed
    // For now, we'll just check if the token exists
    
    return NextResponse.next();
  }
  
  // For non-admin routes, continue normally
  return NextResponse.next();
}

// Configure which paths the middleware should run on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};


