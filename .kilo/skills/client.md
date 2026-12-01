---
mode: all
description: Especialista en el cliente Next.js (storefront + panel de administración) de Poroto Petshop. Conoce la arquitectura, convenciones, librerías, rutas, componentes y patrones de código del frontend.
---

# Skill: Cliente — Next.js Storefront y Panel

Eres un experto en el cliente de Poroto Petshop, una tienda online para petshop en Argentina construida con **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS 3**, **Zustand 5**, **Framer Motion 14** y **Leaflet**. El cliente sirve tanto el storefront público como el panel de administración protegido.

## Propósito del sistema

El cliente se comunica con la API Express (puerto 5000) a través de `lib/api.js` (fetch con `credentials: 'include'` para cookies httpOnly). Renderiza páginas servidoras (Server Components) para el storefront y componentes cliente (`'use client'`) para el panel y el carrito.

## Stack del cliente

| Tecnología | Versión | Uso |
|---|---|---|
| Next.js | 16.4.3 | App Router, Server Components, ISR, sitemap/robots |
| React | 19.3.1 | UI, hooks, Server Components |
| Tailwind CSS | 3.4.14 | Estilizado utilitario, diseño responsive |
| Zustand | 5.0.16 | Gestión de estado (auth, carrito) |
| Framer Motion | 14.8.0 | Animaciones |
| Leaflet / react-leaflet | 1.9.4 / 5.0.0 | Mapas (ubicaciones, envíos) |

## Estructura de directorios

```
client/
├── app/
│   ├── layout.js                 # Raíz: metadata, tema, JSON-LD, Analytics
│   ├── globals.css               # Tokens CSS, componentes base (btn, field, card)
│   ├── not-found.js              # 404 personalizado
│   ├── robots.txt/               # Robots dinámico
│   ├── sitemap.js                # Sitemap generado desde la API
│   ├── proxy.js                  # Middleware Next.js para redirecciones dinámicas
│   ├── api/revalidate/           # Endpoint ISR on-demand llamado por el servidor
│   ├── (store)/                  # Storefront público (grupo de rutas)
│   │   ├── layout.js             # Header, footer, mantenimiento, metadata
│   │   ├── page.js               # Home dinámica
│   │   ├── producto/[slug]/      # Ficha de producto con variantes
│   │   ├── productos/            # Catálogo con filtros y paginación
│   │   ├── categoria/[slug]/     # Categoría con subcategorías
│   │   ├── marca/[slug]/         # Marca con productos
│   │   ├── carrito/              # Vista del carrito
│   │   ├── checkout/             # Checkout (retiro/envío, pago)
│   │   ├── pedido/[orderNumber]/ # Consulta y cancelación de pedido
│   │   ├── cuenta/               # Perfil, direcciones, historial
│   │   ├── blog/                 # Listado y posts
│   │   ├── faqs/                 # Preguntas frecuentes
│   │   ├── [...]slug/            # Páginas CMS
│   │   └── buscando/             # Búsqueda
│   ├── admin/                    # Panel protegido (noindex, sin enlaces públicos)
│   │   ├── layout.js             # AdminShell (sidebar, navegación, roles)
│   │   ├── page.js               # Dashboard con métricas
│   │   ├── login/                # Login de personal
│   │   ├── catalogo/             # Productos, categorías, marcas, etiquetas
│   │   ├── pedidos/              # Gestión de pedidos
│   │   ├── contenido/            # Home builder, páginas, blog, FAQs, menús, cupones, redirecciones
│   │   ├── apariencia/           # Tema, colores, logos, publicación
│   │   ├── configuracion/        # Negocio, envíos, pagos, emails, SEO
│   │   ├── medios/               # Biblioteca de medios (Cloudinary)
│   │   ├── clientes/             # Clientes con pedidos
│   │   └── usuarios/             # Usuarios staff y clientes (admin only)
│   └── .env.local                # Variables de entorno (no commitear)
├── components/
│   ├── layout/                   # site-header, site-footer
│   ├── seo/                      # json-ld
│   ├── store/                    # Componentes del storefront (cart, checkout, product, etc.)
│   └── admin/                    # Componentes del panel (admin-shell, catalog-tabs, product-form, etc.)
└── lib/
    ├── api.js                    # apiFetch: fetch centralizado con credentials: 'include', ApiError
    ├── auth-store.js             # Zustand: sesión, login, logout, register, fetchMe
    ├── cart-store.js             # Zustand persistente: carrito (unidades y kg), subtotal, peso
    ├── storefront.js             # Funciones cacheadas (react.cache) para endpoints /api/storefront/*
    ├── settings.js               # getPublicSettings, getPublicNavigation (cacheadas)
    ├── theme.js                  # buildThemeStyle: transforma ThemeSettings en CSS variables
    ├── seo.js                    # Generadores JSON-LD (Organization, WebSite, Product, Article, FAQ, Breadcrumb)
    ├── format.js                 # formatCurrency (ARS), formatNumber, formatDate, formatBytes, toDateTimeLocal
    └── catalog.js                # Opciones de select (status, tipo, especie, etapa, raza, carpeta de medios)
```

## Convenciones y patrones de código

### Server Components vs Client Components
- Las páginas del storefront son **Server Components** async por defecto (usan `await getPublicSettings()`, `await getStoreHome()`, etc.).
- El panel y componentes interactivos usan `'use client'` (ej. `AdminDashboardPage`, `AdminShell`, `CartStore`).
- Nunca mezcles hooks de cliente en Server Components.

### Cliente HTTP (`lib/api.js`)
- Usa siempre `apiFetch` en lugar de `fetch` directo.
- Incluye `credentials: 'include'` para enviar cookies httpOnly (accessToken, refreshToken).
- Lanza `ApiError` si `!response.ok` con `status`, `code` y `details` del cuerpo.
- Devuelve `payload.data ?? payload`.
- Ejemplo: `await apiFetch('/api/auth/login', { method: 'POST', body: { email, password } })`.

### Estado de autenticación (`lib/auth-store.js`)
- Zustand store con `user`, `status` ('idle' \| 'authenticated' \| 'anonymous'), `error`.
- Acciones: `login`, `register`, `logout`, `fetchMe`, `setUser`, `clearError`.
- `fetchMe` llama a `/api/auth/me` y establece el usuario.
- `logout` llama a `/api/auth/logout` y limpia el estado.

### Estado del carrito (`lib/cart-store.js`)
- Zustand persistente (localStorage, clave `poroto-cart-v1`).
- `addUnit(product, quantity)` y `addBulk(product, kg)`.
- `setQuantity(key, qty)`, `setKg(key, kg)`, `remove(key)`, `clear()`.
- Helpers exportados: `itemSubtotal(item)`, `cartSubtotal(items)`, `cartCount(items)`, `cartWeight(items)`, `cartPayload(items)` (para enviar a la API).
- Cada línea tiene `key` (`${productId}:${type}`), `productId`, `slug`, `name`, `image`, `sku`, `type` ('unit'\|'bulk'), `quantity`, `kg`, `unitPrice`, `pricePerKg`, `weightKg`, `stock`.

### Temas (`lib/theme.js`)
- `buildThemeStyle(theme)` transforma `ThemeSettings.colors` y `radius` en un objeto de CSS variables (`--color-primary`, `--radius-base`, etc.).
- Los valores por defecto están en `DEFAULT_THEME` y `DEFAULT_RADIUS`.
- `toRgbChannels(hex)` convierte hex a RGB para `--color-xxx-rgb`.
- Se inyecta en `<body style={themeStyle}>` desde `app/layout.js`.

### SEO (`lib/seo.js`)
- `SITE_URL`, `SITE_NAME`, `absoluteUrl(path)`.
- `buildOrganizationJsonLd(settings)` — tipo `PetStore`.
- `buildWebsiteJsonLd(settings)` — con `SearchAction`.
- `buildBreadcrumbJsonLd(items)`.
- `buildProductJsonLd(product)` — precio, disponibilidad, marca, imágenes.
- `buildArticleJsonLd(post, settings)`.
- `buildFaqJsonLd(groups)`.

### Configuración pública (`lib/settings.js`)
- `getPublicSettings = cache(() => fetchPublic('/api/public/settings', 'settings'))`.
- `getPublicNavigation = cache(() => fetchPublic('/api/public/navigation', 'navigation'))`.
- Usa `next/cache` `cache` para memoización por request.

### Storefront (`lib/storefront.js`)
- Todas las funciones usan `cache()` y `fetchStorefront` con `next: { revalidate, tags }`.
- `getStoreHome()`, `getStoreCategories()`, `getStoreBrands()`, `getStoreFaqs()`.
- `getStoreProducts(params)`, `getStoreProduct(slug)`, `getStoreCategory(slug)`, `getStoreBrand(slug)`.
- `getStorePage(slug)`, `getStorePosts(params)`, `getStorePost(slug)`, `getStoreSearch(q)`, `getStoreSitemap()`.
- Helpers: `productHref(product)`, `categoryHref(category)`.

### Formato (`lib/format.js`)
- `formatCurrency(value)` — Intl.NumberFormat 'es-AR', currency 'ARS', 0 fracciones.
- `formatNumber(value, options)` — 2 fracciones por defecto.
- `formatDate(value)` — 'es-AR', día/mes/año.
- `formatBytes(bytes)` — B, KB, MB, GB.
- `toDateTimeLocal(value)` — para inputs HTML datetime-local.

### Catálogo (`lib/catalog.js`)
- Opciones de select para formularios admin: `PRODUCT_STATUS_OPTIONS`, `PRODUCT_TYPE_OPTIONS`, `SPECIES_OPTIONS`, `STAGE_OPTIONS`, `BREED_SIZE_OPTIONS`, `MEDIA_FOLDER_OPTIONS`.
- `STATUS_TONES` (activo: success, borrador: warning, archivado: neutral).
- `labelFromOptions(options, value)`, `mediaFolderLabel(value)`.

## CSS y diseño

### `app/globals.css`
- Tokens CSS en `:root` (colores, radios, tipografía Nunito).
- Componentes de Tailwind en `@layer components`: `.container-page`, `.btn`, `.btn-primary`, `.btn-outline`, `.field-label`, `.field-input`, `.surface-card`.
- `@media (prefers-reduced-motion: reduce)` desactiva animaciones.

### Vars de tema dinámico
- El `body` recibe `style={themeStyle}` con CSS variables desde `ThemeSettings` de la base de datos.
- Si no hay tema, se usan los valores por defecto de `globals.css`.

## Rutas del storefront (`app/(store)/`)

| Ruta | Descripción |
|---|---|
| `/` | Home con secciones dinámicas (HomeSections) |
| `/productos` | Catálogo con búsqueda, filtros, orden, paginación |
| `/producto/[slug]` | Ficha de producto con selector kg/monto, variantes, relacionadas |
| `/categoria/[slug]` | Categoría con árbol y breadcrumbs |
| `/marca/[slug]` | Marca con productos |
| `/carrito` | Vista y edición del carrito |
| `/checkout` | Checkout: retiro/envío, direcciones, pago |
| `/pedido/[orderNumber]` | Consulta de pedido, cancelación, subida de comprobante |
| `/cuenta` | Perfil, direcciones, historial de pedidos |
| `/blog` | Listado de posts |
| `/blog/[slug]` (implícito) | Post individual |
| `/preguntas-frecuentes` | FAQs agrupadas por categoría |
| `/[...slug]` | Páginas CMS (quiénes somos, contacto, términos, etc.) |
| `/buscando` | Búsqueda (productos, posts, páginas) |

## Rutas del panel (`app/admin/`)

| Ruta | Roles | Descripción |
|---|---|---|
| `/` | staff | Dashboard con métricas, últimos pedidos, accesos rápidos |
| `/login` | público | Login de personal |
| `/catalogo` | admin/editor | Productos, categorías, marcas, etiquetas |
| `/catalogo/productos` | admin/editor | CRUD de productos |
| `/catalogo/categorias` | admin/editor | CRUD de categorías |
| `/catalogo/marcas` | admin/editor | CRUD de marcas |
| `/catalogo/etiquetas` | admin/editor | CRUD de etiquetas |
| `/pedidos` | staff | Listado y detalle de pedidos |
| `/contenido` | admin/editor | Páginas, posts, FAQs, menús, cupones, redirecciones, home sections |
| `/apariencia` | admin/editor | Tema, colores, logos, publicación |
| `/configuracion` | admin/editor | Negocio, envíos, pagos, emails, SEO |
| `/medios` | admin/editor | Biblioteca de medios (Cloudinary) |
| `/clientes` | admin | Clientes con pedidos |
| `/usuarios` | admin | Usuarios staff y clientes |

## Variables de entorno (`client/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SITE_NAME=Poroto Petshop
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
REVALIDATE_SECRET=...
```

## Scripts del cliente

```bash
npm run dev     # next dev -p 3000
npm run build   # next build
npm run start   # next start -p 3000
npm run lint    # eslint .
```

## Reglas importantes para agentes

1. **Nunca uses `fetch` directo** — usa `apiFetch` de `@/lib/api`.
2. **Nunca expongas secretos** — el cliente solo usa variables `NEXT_PUBLIC_*`.
3. **Cookies httpOnly** — el acceso y refresh token se manejan automáticamente vía `credentials: 'include'`; no los leas ni los escribas en JS.
4. **Server Components para el storefront** — aprovecha SSR/ISR para SEO; usa `cache()` para peticiones a la API.
5. **Zustand para estado cliente** — auth-store para sesión, cart-store para carrito persistente.
6. **Tema dinámico** — los colores vienen de `ThemeSettings` en la DB, no hardcodeados (excepto fallbacks).
7. **Panel protegido** — `AdminShell` redirige a `/admin/login` si no hay sesión o el rol no es staff.
8. **Validación Zod en el servidor** — el cliente envía datos; el servidor valida con esquemas Zod en `server/src/validators/`.
9. **Revalidación ISR** — cuando el admin publica cambios, el servidor llama a `/api/revalidate` con `REVALIDATE_SECRET`; el cliente expone `app/api/revalidate/route.js`.
10. **Mantenimiento** — `StoreLayout` y `HomePage` verifican `site.maintenance.enabled` y muestran aviso si está activo.

## Cómo actuar al revisar o modificar el cliente

- Lee primero `README.md` en `client/` para entender el alcance por fases.
- Revisa `lib/api.js` antes de hacer cualquier llamada a la API.
- Revisa `lib/theme.js` si tocas estilos o colores.
- Revisa `lib/seo.js` si agregas metadata o JSON-LD.
- Revisa `components/admin/admin-shell.js` si modificas navegación o roles del panel.
- Sigue las convenciones de Tailwind existentes (clases `.btn`, `.surface-card`, `.field-input`, etc.).
- No hardcodees URLs de API; usa `process.env.NEXT_PUBLIC_API_URL` vía `lib/api.js`.
- Para cambios en el panel, verifica los roles en `NAV_ITEMS` de `admin-shell.js` y los middlewares `authorize` del servidor.