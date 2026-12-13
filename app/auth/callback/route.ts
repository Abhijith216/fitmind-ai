import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { safeNext } from '@/lib/auth';
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  // Recovery redirect is an explicit same-origin allowlist exception.
  const next =
    url.searchParams.get('next') === '/auth/reset-password'
      ? '/auth/reset-password'
      : safeNext(url.searchParams.get('next'));
  if (code) {
    try {
      const client = await createClient();
      if (client) {
        const { error } = await client.auth.exchangeCodeForSession(code);
        if (!error) {
          const response = NextResponse.redirect(new URL(next, url.origin));
          response.cookies.set('guest_mode', '', { path: '/', maxAge: 0 });
          return response;
        }
      }
    } catch {
      /* Return a friendly sign-in failure. */
    }
  }
  return NextResponse.redirect(new URL('/login?error=auth_failed', url.origin));
}
