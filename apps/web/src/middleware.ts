import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const pathname = url.pathname;

  // Bypass static files, api, next internals, and asset files immediately
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
  }

  const host = request.headers.get('host') || '';

  // Extract hostname without port
  const hostname = host.split(':')[0];
  const domainParts = hostname.split('.');

  // Check if accessing via subdomain (e.g. sirket.erp.com or test.localhost)
  if (domainParts.length > 2 && domainParts[0] !== 'www') {
    const subdomain = domainParts[0];

    // If accessing admin subdomain (admin.erp.com or admin.localhost), rewrite to /admin
    if (subdomain === 'admin') {
      if (!pathname.startsWith('/admin')) {
        url.pathname = `/admin${pathname}`;
        return NextResponse.rewrite(url);
      }
    } else {
      // For company subdomains (e.g. sirket.erp.com or sirket.lvh.me)
      // Redirect root '/' directly to '/login' so tenants never see the sales landing page
      if (pathname === '/') {
        url.pathname = '/login';
        return NextResponse.redirect(url);
      }

      const requestHeaders = new Headers(request.headers);
      requestHeaders.set('x-tenant-subdomain', subdomain);

      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
