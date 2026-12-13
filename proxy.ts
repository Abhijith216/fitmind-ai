import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { supabaseConfig } from './lib/config';

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  response.headers.set('Cache-Control', 'private, no-store');
  const path = request.nextUrl.pathname;
  if (
    path.startsWith('/api/') ||
    path === '/' ||
    path === '/login' ||
    path === '/privacy' ||
    path.startsWith('/auth/')
  )
    return response;
  if (request.cookies.get('guest_mode')?.value === 'true') return response;
  const config = supabaseConfig();
  if (config) {
    const supabase = createServerClient(config.url, config.key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookies) {
          cookies.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          response.headers.set('Cache-Control', 'private, no-store');
          cookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
      global: {
        fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(8000) }),
      },
    });
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) return response;
    } catch {
      /* Expired or unavailable auth goes to login. */
    }
  }
  const url = new URL('/login', request.url);
  url.searchParams.set('next', path);
  const redirect = NextResponse.redirect(url);
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  redirect.headers.set('Cache-Control', 'private, no-store');
  return redirect;
}
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp4|woff2|woff|ttf)$).*)',
  ],
};
