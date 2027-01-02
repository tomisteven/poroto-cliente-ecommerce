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
  const { pathname, search, searchParams } = request.nextUrl;

  // ?page=1 duplica la primera página: se redirige a la URL limpia.
  if (
    (request.method === 'GET' || request.method === 'HEAD') &&
    searchParams.get('page') === '1'
  ) {
    const target = request.nextUrl.clone();
    target.searchParams.delete('page');
    return NextResponse.redirect(target, 301);
  }

  try {
    const response = await fetch(`${API_URL}/api/storefront/redirects`, {
      headers: internalRequestHeaders(),
      next: { revalidate: 60, tags: ['content'] },
    });

    if (response.ok) {
      const payload = await response.json();
      const redirect = (payload?.data?.items || []).find((item) => item.from === pathname);

      // Rutas internas relativas, sin barras invertidas ni caracteres de
      // control o espacios: el parser de URL los elimina y "/\t/evil.com"
      // terminaría interpretándose como "//evil.com" (redirección abierta).
      const target = String(redirect?.to || '');
      const isSafeRelative =
        target.startsWith('/') &&
        !target.startsWith('//') &&
        !target.includes('\\') &&
        !/[\u0000-\u0020\u007f]/.test(target);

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
