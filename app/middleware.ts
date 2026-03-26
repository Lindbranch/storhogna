import { type NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import type { CookieOptions } from '@supabase/ssr';

export async function middleware(request: NextRequest) {
  // Paths that require admin authentication
  const adminPaths = ['/admin'];

  // Check if the request path requires admin auth
  const isAdminPath = adminPaths.some(path =>
    request.nextUrl.pathname.startsWith(path)
  );

  if (!isAdminPath) {
    return NextResponse.next();
  }

  // Create a Supabase client for server-side auth check
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Get the user session
  const {
    data: { session },
  } = await supabase.auth.getSession();

  // If no session, redirect to login
  if (!session) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // TODO: Check if user has admin role
  // For MVP, any authenticated user can access /admin
  // In production, add role checking here:
  // const isAdmin = session.user?.user_metadata?.is_admin || false;
  // if (!isAdmin) {
  //   return NextResponse.redirect(new URL('/', request.url));
  // }

  return response;
}

export const config = {
  matcher: ['/admin/:path*'],
};
