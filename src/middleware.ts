import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  // Rotas que requerem autenticação
  const protectedRoutes = ['/painel'];
  // Rotas que redirecionam usuários autenticados
  const authRoutes = ['/login', '/signup', '/forgot-password'];

  const isProtectedRoute = protectedRoutes.some(route => 
    req.nextUrl.pathname.startsWith(route)
  );
  const isAuthRoute = authRoutes.includes(req.nextUrl.pathname);

  // Se usuário não está logado e tenta acessar rota protegida
  if (isProtectedRoute && !session) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // Se usuário está logado e tenta acessar páginas de auth
  if (isAuthRoute && session) {
    return NextResponse.redirect(new URL('/painel', req.url));
  }

  // Redirect root para login se não autenticado, senão para painel
  if (req.nextUrl.pathname === '/') {
    if (session) {
      return NextResponse.redirect(new URL('/painel', req.url));
    } else {
      return NextResponse.redirect(new URL('/login', req.url));
    }
  }

  return res;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};