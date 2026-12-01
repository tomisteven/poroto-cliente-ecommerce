# Client — Storefront y panel

Next.js 16 App Router + JavaScript, React 19, Tailwind CSS 3, Framer Motion 14 y Zustand 5.

## Scripts

```bash
npm run dev     # http://localhost:3000
npm run build
npm run start
npm run lint
```

## Deploy

El cliente está preparado para Netlify. Ver [`DEPLOY.md`](./DEPLOY.md) para
variables de entorno, dominio, cookies y checklist de producción.

## Variables

Copiar `.env.example` a `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SITE_NAME=Poroto Petshop
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
REVALIDATE_SECRET=
```

## Rutas Fase 1

| Ruta | Descripción |
| --- | --- |
| `/` | Home dinámica con datos de `SiteSettings` |
| `/admin` | Dashboard protegido |
| `/admin/login` | Login del personal |

El panel vive bajo `app/admin`, tiene metadata `noindex` y no se enlaza desde el storefront.

## Theming

`app/globals.css` define tokens por defecto. `lib/theme.js` transforma `ThemeSettings.colors` y `ThemeSettings.radius` en CSS variables que se inyectan en el `<body>` desde el layout raíz. Cuando el admin guarde cambios, la revalidación on-demand actualizará el tema sin redeploy.

## Cliente HTTP

`lib/api.js` centraliza `fetch` con `credentials: 'include'`, parseo de errores y `ApiError`. El store de Zustand (`lib/auth-store.js`) maneja sesión, login, logout y estado del panel.

## Próximas fases

- Fase 2: admin de catálogo y biblioteca de medios.
- Fase 3: listado, ficha con selector kg/monto y carrito.
- Fase 4: checkout y envíos.
- Fase 5: pagos y emails.
- Fase 6: CMS, home builder y theming en vivo.
- Fase 7: SEO técnico y performance.
- Fase 8: animaciones, dashboard y pulido.
