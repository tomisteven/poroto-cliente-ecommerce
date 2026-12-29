import { NextResponse } from 'next/server';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(
  /\/+$/,
  ''
);

function internalRequestHeaders() {
  const secret = process.env.REVALIDATE_SECRET || '';
  return secret ? { 'x-poroto-internal': secret } : {};
}

export async function proxy(request) {
  const { pathname, search } = request.nextUrl;

  try {
    const response = await fetch(`${API_URL}/api/storefront/redirects`, {
      headers: internalRequestHeaders(),
      next: { revalidate: 60, tags: ['content'] },
    });

    if (response.ok) {
      const payload = await response.json();
      const redirect = (payload?.data?.items || []).find((item) => item.from === pathname);

      // Sólo rutas internas relativas: evita redirecciones abiertas si un
      // destino empieza con // o contiene barras invertidas.
      const target = String(redirect?.to || '');
      const isSafeRelative =
        target.startsWith('/') && !target.startsWith('//') && !target.includes('\\');

      if (redirect && isSafeRelative) {
        return NextResponse.redirect(
          new URL(`${target}${search}`, request.url),
          redirect.statusCode
        );
      }
    }
  } catch (error) {
    // Si la API no está disponible, la navegación sigue su curso normal.
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api|admin).*)'],
};
