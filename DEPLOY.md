# Deploy del cliente en Netlify

Sitio de producción: **https://porotopetshop.com.ar** (apex). `https://www.porotopetshop.com.ar`
redirige 301 al apex. La API vive en Vercel en **https://api.porotopetshop.com.ar**.

Este repositorio contiene solo el cliente Next.js. Se despliega en Netlify con el
adaptador oficial de Next.js (OpenNext), que Netlify detecta automáticamente.

## 1. Configuración de Netlify

- **Build command:** `npm run build`
- **Node.js:** 22 (definido en `netlify.toml` y `.nvmrc`)
- **Publish directory:** `.next` (definido en `netlify.toml`).
- No fijar `@netlify/plugin-nextjs` en `package.json`: Netlify lo detecta y actualiza solo.
- DNS: `porotopetshop.com.ar` usa los nameservers de Netlify (`dns1-4.p08.nsone.net`).
  El registro CNAME `api` se crea en Netlify DNS para apuntar a Vercel.

## 2. Variables de entorno (Netlify → Production)

| Variable | Valor final |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | `https://api.porotopetshop.com.ar` |
| `NEXT_PUBLIC_SITE_URL` | `https://porotopetshop.com.ar` |
| `NEXT_PUBLIC_SITE_NAME` | `Poroto Petshop` |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | `rgdqfigi` (opcional; el cliente actual no lo usa) |
| `REVALIDATE_SECRET` | El mismo valor de 48 caracteres cargado en Vercel (copiar de `client/.env.netlify`) |

> `NEXT_PUBLIC_*` se fija en el bundle durante el build. Después de cambiar
> `NEXT_PUBLIC_API_URL` o `NEXT_PUBLIC_SITE_URL` hay que hacer
> **Deploys → Trigger deploy → Clear cache and deploy site**.

El archivo local `client/.env.netlify` (ignorado por Git) ya tiene estos valores finales.

### Alternativa provisoria sin `api.porotopetshop.com.ar`

Si todavía no se creó el subdominio:

```env
NEXT_PUBLIC_API_URL=https://poroto-servidor-ecommerce.vercel.app
NEXT_PUBLIC_SITE_URL=https://porotopetshop.com.ar
```

En Vercel hay que usar `COOKIE_SAMESITE=none` y `SERVER_PUBLIC_URL`/`MP_WEBHOOK_URL`
con la URL de Vercel. El storefront público funciona, pero el login del admin en
Safari/Firefox/incógnito puede fallar por bloqueo de cookies de terceros. Cuando el
subdominio esté listo, volver a los valores finales y redeployar con caché limpia.

## 3. Dominios y cookies

El sitio (apex) y la API (`api.porotopetshop.com.ar`) comparten el dominio padre
`porotopetshop.com.ar`: las cookies son same-site. En Vercel:

```env
COOKIE_SAMESITE=lax
COOKIE_DOMAIN=
```

Las cookies se emiten host-only en `api.porotopetshop.com.ar` con `httpOnly` y `secure`
en producción. El cliente envía `credentials: 'include'` en `lib/api.js`.

## 4. Revalidación on-demand

Vercel llama a `https://porotopetshop.com.ar/api/revalidate` (`CLIENT_REVALIDATE_URL`)
cuando se guardan cambios en el admin. `REVALIDATE_SECRET` tiene que ser idéntico en
Vercel y Netlify. Si no coincide, el sitio se actualiza igual por ISR, pero no al instante.

Los videos de portada se suben directo desde el navegador a Cloudinary con una firma
temporal de la API; no pasan por Netlify ni por el límite de Vercel.

## 5. Checklist después del deploy

1. `https://porotopetshop.com.ar` responde 200 y `https://www.porotopetshop.com.ar`
   redirige 301 al apex.
2. Cargar la home, categorías, productos, `/suscripcion` y `/suscripcion/personalizada`.
3. Iniciar sesión en `/admin/login` desde el dominio apex y recargar para confirmar
   que la cookie persiste.
4. Guardar un producto y verificar que el storefront se revalide.
5. Probar el chat "Porotito" y una consulta a la API desde el navegador.
6. Probar el pedido por WhatsApp y el checkout clásico.
7. Verificar `https://porotopetshop.com.ar/sitemap.xml` y `/robots.txt`: las URLs y el
   `Sitemap:` deben apuntar a `https://porotopetshop.com.ar`.
8. Google Search Console: verificar la propiedad `https://porotopetshop.com.ar` (o la
   propiedad de dominio `porotopetshop.com.ar`) y enviar el sitemap apex.

## 6. Build local

```bash
npm install
npm run build
npm run start
```

Para desarrollo, `npm run dev` usa el puerto 3000 y la API local en
`http://localhost:9090` (según `.env.local`).
