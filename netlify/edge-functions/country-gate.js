const DEFAULT_ALLOWED_COUNTRIES = 'AR';

// La revalidación la llama el servidor de la API (Vercel) y ya valida su secreto.
const EXEMPT_PATHS = new Set(['/api/revalidate']);

// Buscadores y previews de redes: solo pueden leer páginas públicas (GET/HEAD).
const PUBLIC_BOTS =
  /(googlebot|google-inspectiontool|adsbot-google|storebot-google|googlebot-image|googlebot-news|googleother|google-extended|mediapartners-google|apis-google|feedfetcher-google|bingbot|bingpreview|duckduckbot|applebot|yandexbot|facebookexternalhit|facebot|whatsapp|twitterbot|linkedinbot|slackbot|telegrambot|discordbot)/i;
const PRIVATE_PATHS = /^\/(?:admin|api)(?:\/|$)/i;

function getAllowedCountries() {
  let raw = DEFAULT_ALLOWED_COUNTRIES;
  try {
    const configured = globalThis.Netlify?.env?.get?.('ALLOWED_COUNTRY_CODES');
    if (configured && String(configured).trim()) raw = String(configured);
  } catch (error) {
    // Si no se puede leer el entorno, queda solo Argentina.
  }
  return new Set(
    raw
      .split(',')
      .map((code) => code.trim().toUpperCase())
      .filter(Boolean)
  );
}

const BLOCKED_HTML = `<!doctype html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Acceso restringido | Poroto Petshop</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #fff8ec; color: #17212b; font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; }
  main { width: 100%; max-width: 480px; padding: 34px 28px; text-align: center; background: #fff; border: 1px solid rgba(23,33,43,.08); border-radius: 28px; box-shadow: 0 24px 60px -34px rgba(23,33,43,.45); }
  .eyebrow { margin: 0; color: #a84300; font-size: 12px; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; }
  h1 { margin: 12px 0 0; font-size: 30px; line-height: 1.1; }
  p { margin: 14px 0 0; color: #4b5563; font-size: 15px; line-height: 1.6; }
  .muted { color: #6b7280; font-size: 13px; }
</style>
</head>
<body>
<main>
  <p class="eyebrow">Poroto Petshop</p>
  <h1>Acceso restringido</h1>
  <p>Esta tienda está disponible únicamente para <strong>Argentina</strong>.</p>
  <p class="muted">Si estás en Argentina y ves este mensaje, revisá si tenés activada una VPN o un proxy.</p>
</main>
</body>
</html>`;

function blockedHeaders(extra = {}) {
  return {
    'cache-control': 'no-store',
    'x-robots-tag': 'noindex, nofollow',
    'content-language': 'es-AR',
    ...extra,
  };
}

export default async (request, context) => {
  const url = new URL(request.url);
  const pathname = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : url.pathname;

  if (EXEMPT_PATHS.has(pathname)) return;

  const country = String(context.geo?.country?.code || '')
    .trim()
    .toUpperCase();

  if (getAllowedCountries().has(country)) return;

  // Si Netlify no pudo resolver el país, no bloqueamos para evitar una caída total.
  if (!country) return;

  const method = String(request.method || 'GET').toUpperCase();
  const userAgent = request.headers.get('user-agent') || '';
  const isPublicRead = method === 'GET' || method === 'HEAD';
  const isPrivatePath = PRIVATE_PATHS.test(pathname);

  if (isPublicRead && !isPrivatePath && PUBLIC_BOTS.test(userAgent)) return;

  if (method === 'HEAD') {
    return new Response(null, { status: 403, headers: blockedHeaders() });
  }

  if (pathname.startsWith('/api/') || pathname.startsWith('/_next/')) {
    return new Response(
      JSON.stringify({
        success: false,
        code: 'COUNTRY_NOT_ALLOWED',
        message: 'Este servicio está disponible solo para Argentina.',
      }),
      {
        status: 403,
        headers: blockedHeaders({ 'content-type': 'application/json; charset=utf-8' }),
      }
    );
  }

  return new Response(BLOCKED_HTML, {
    status: 403,
    headers: blockedHeaders({ 'content-type': 'text/html; charset=utf-8' }),
  });
};

export const config = {
  path: '/*',
};
