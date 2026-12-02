# Deploy del cliente en Netlify

Este repositorio contiene solo el cliente Next.js. Se despliega en Netlify con el
adaptador oficial de Next.js (OpenNext), que Netlify detecta automáticamente.

## 1. Crear el repositorio

Subí **solamente el contenido de la carpeta `client/`** como raíz del repositorio.
No incluyas `node_modules/`, `.next/`, `.env.local` ni archivos locales.

El `.gitignore` de esta carpeta ya excluye esos archivos.

## 2. Configurar Netlify

- **Build command:** `npm run build`
- **Node.js:** 22 (definido en `netlify.toml` y `.nvmrc`)
- **Publish directory:** `.next` (ya definido en `netlify.toml`).
- No hace falta instalar `@netlify/plugin-nextjs` manualmente: Netlify lo detecta
  y actualiza solo. No lo fijes en `package.json`.

Netlify soporta Next.js 16 con App Router, SSR, ISR, Route Handlers, middleware y
revalidación on-demand sin configuración extra.

## 3. Variables de entorno

Configurarlas en **Site configuration → Environment variables** antes del build:

| Variable | Obligatoria | Ejemplo |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Sí | `https://api.tudominio.com` |
| `NEXT_PUBLIC_SITE_URL` | Sí | `https://tienda.tudominio.com` |
| `NEXT_PUBLIC_SITE_NAME` | Sí | `Poroto Petshop` |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | No | `mi-cloud` |
| `REVALIDATE_SECRET` | Sí | mismo valor que en el servidor |

> `NEXT_PUBLIC_*` se incorpora al bundle durante el build. Si cambiás
> `NEXT_PUBLIC_API_URL` o `NEXT_PUBLIC_SITE_URL`, tenés que volver a desplegar.

## 4. Dominios y cookies (importante)

El panel de administración usa cookies httpOnly contra la API. Para que el login
funcione de forma confiable:

- **Recomendado:** usar subdominios del mismo dominio, por ejemplo
  `tienda.tudominio.com` (Netlify) y `api.tudominio.com` (Vercel). Así las cookies
  son same-site y no dependen de cookies de terceros.
- Si usás `algo.netlify.app` y `algo.vercel.app`, son sitios distintos. En el
  servidor hay que configurar `COOKIE_SAMESITE=none`, pero algunos navegadores
  (Safari, Chrome con bloqueo de terceros) pueden bloquear la sesión del admin.

## 5. Revalidación

El servidor llama a `https://TU-SITIO/api/revalidate` cuando se guardan cambios
en el admin. Para eso tiene que coincidir `REVALIDATE_SECRET` en ambos proyectos.
Si no coincide, el sitio igual se actualiza por tiempo (ISR), pero no al instante.

Los videos de portada se suben directo desde el navegador a Cloudinary, usando una
firma temporal de la API. No pasan por Netlify ni por el límite de Vercel.

## 6. Checklist después del deploy

1. Abrir la home y verificar que carguen productos y categorías.
2. Probar `/suscripcion` y `/suscripcion/personalizada`.
3. Iniciar sesión en `/admin/login` y navegar el panel.
4. Guardar un producto y confirmar que el storefront se revalide.
5. Subir una imagen de hasta 4 MB.
6. Probar un pedido por WhatsApp y el checkout clásico.
7. Verificar que `sitemap.xml` y `robots.txt` usen el dominio final.

## 7. Build local

```bash
npm install
npm run build
npm run start
```

Para desarrollo, `npm run dev` usa el puerto 3000.
