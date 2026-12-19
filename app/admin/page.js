'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/lib/auth-store';
import { formatCurrency, formatDate } from '@/lib/format';

const ORDER_STATUS_LABELS = {
  pendiente_pago: 'Pendiente de pago',
  pagado: 'Pago confirmado',
  en_preparacion: 'En preparación',
  listo_retirar: 'Listo para retirar',
  enviado: 'Enviado',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
  reembolsado: 'Reembolsado',
};

const QUICK_LINKS = [
  { href: '/admin/catalogo/productos/nuevo', label: 'Nuevo producto' },
  { href: '/admin/precios-kg', label: 'Precios por kg' },
  { href: '/admin/pedidos', label: 'Ver pedidos' },
  { href: '/admin/contenido', label: 'Editar contenido' },
  { href: '/admin/configuracion', label: 'Configuración' },
];

const MODULES = [
  ['Catálogo', 'Productos unit/bulk, variantes, stock, categorías, marcas y etiquetas.'],
  ['Pedidos', 'Estados, pagos, envíos, comprobantes, stock y expiración automática.'],
  ['Contenido', 'Home builder, páginas, blog, FAQs, banners, menús, cupones y redirecciones.'],
  ['Apariencia', 'Tema, colores, tipografías, logos y publicación con revalidación.'],
  ['SEO', 'Metadata, JSON-LD, robots, sitemap, analytics y Search Console.'],
  ['Cuentas', 'Perfiles, direcciones, historial de pedidos y recuperación de contraseña.'],
];

export default function AdminDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const [apiStatus, setApiStatus] = useState('checking');
  const [catalog, setCatalog] = useState(null);
  const [content, setContent] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    let active = true;

    apiFetch('/api/admin/ping')
      .then(() => {
        if (active) setApiStatus('ok');
      })
      .catch(() => {
        if (active) setApiStatus('error');
      });

    apiFetch('/api/admin/catalog/summary')
      .then((data) => {
        if (active) setCatalog(data);
      })
      .catch(() => {});

    apiFetch('/api/admin/content/summary')
      .then((data) => {
        if (active) setContent(data);
      })
      .catch(() => {});

    apiFetch('/api/admin/orders?limit=5')
      .then((data) => {
        if (active) setRecentOrders(data.items || []);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const statCards = [
    {
      label: 'Productos',
      value: catalog?.products?.total ?? '—',
      hint: `${catalog?.products?.active ?? '—'} activos`,
      href: '/admin/catalogo',
    },
    {
      label: 'Stock bajo',
      value: catalog?.products?.lowStock ?? '—',
      hint: 'Unidades y fraccionados',
      href: '/admin/catalogo?lowStock=true',
    },
    {
      label: 'Pedidos',
      value: content?.orders ?? '—',
      hint: `${content?.pendingOrders ?? '—'} pendientes de pago`,
      href: '/admin/pedidos',
    },
    {
      label: 'Clientes',
      value: content?.customers ?? '—',
      hint: 'Emails únicos con pedidos',
      href: '/admin/clientes',
    },
    {
      label: 'Contenido',
      value: content ? content.pages + content.posts + content.faqs : '—',
      hint: `${content?.pages ?? '—'} páginas · ${content?.posts ?? '—'} posts · ${content?.faqs ?? '—'} FAQs`,
      href: '/admin/contenido',
    },
    {
      label: 'Imágenes',
      value: catalog?.media ?? '—',
      hint: 'En la biblioteca de medios',
      href: '/admin/medios',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">Bienvenido</p>
          <h1 className="mt-1 text-3xl font-extrabold">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            {user?.name} · Rol {user?.role}
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-2 self-start rounded-full border px-4 py-2 text-xs font-semibold ${
            apiStatus === 'ok'
              ? 'border-success/30 bg-success/10 text-success'
              : apiStatus === 'error'
                ? 'border-error/30 bg-error/10 text-error'
                : 'border-border bg-surface text-muted'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              apiStatus === 'ok'
                ? 'bg-success'
                : apiStatus === 'error'
                  ? 'bg-error'
                  : 'bg-muted'
            }`}
          />
          {apiStatus === 'ok'
            ? 'API conectada'
            : apiStatus === 'error'
              ? 'Sin conexión con la API'
              : 'Verificando API...'}
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Métricas">
        {statCards.map((card) => (
          <Link key={card.label} href={card.href} className="surface-card p-5 transition hover:border-primary">
            <p className="text-sm font-semibold text-muted">{card.label}</p>
            <p className="mt-3 text-3xl font-extrabold">{card.value}</p>
            <p className="mt-1 text-xs text-muted">{card.hint}</p>
          </Link>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="surface-card p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Últimos pedidos</h2>
            <Link href="/admin/pedidos" className="text-xs font-semibold text-primary hover:underline">
              Ver todos
            </Link>
          </div>

          {recentOrders.length ? (
            <div className="mt-4 divide-y divide-border">
              {recentOrders.map((order) => (
                <Link
                  key={order._id || order.orderNumber}
                  href="/admin/pedidos"
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm transition hover:text-primary"
                >
                  <div>
                    <p className="font-semibold">{order.orderNumber}</p>
                    <p className="text-xs text-muted">
                      {order.customer?.firstName} {order.customer?.lastName} · {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{formatCurrency(order.totals?.total)}</p>
                    <p className="text-xs text-muted">{ORDER_STATUS_LABELS[order.status] || order.status}</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted">Todavía no hay pedidos.</p>
          )}
        </div>

        <div className="space-y-6">
          <div className="surface-card p-6">
            <h2 className="text-lg font-bold">Accesos rápidos</h2>
            <div className="mt-4 grid gap-2">
              {QUICK_LINKS.map((link) => (
                <Link key={link.href} href={link.href} className="btn-outline justify-between">
                  <span>{link.label}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="surface-card p-6">
            <h2 className="text-lg font-bold">Estado del sistema</h2>
            <ul className="mt-4 space-y-2 text-sm text-muted">
              <li>API y base de datos conectadas.</li>
              <li>Revalidación automática del storefront.</li>
              <li>Stock reservado y liberación automática.</li>
              <li>Emails transaccionales configurables.</li>
              <li>SEO, analytics y sitemap activos.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="surface-card p-6">
        <h2 className="text-lg font-bold">Módulos implementados</h2>
        <p className="mt-1 text-sm text-muted">Todas las fases del e-commerce están disponibles en el panel.</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {MODULES.map(([name, detail]) => (
            <div key={name} className="rounded-base border border-border p-4">
              <p className="text-sm font-semibold text-primary">{name}</p>
              <p className="mt-1 text-xs leading-5 text-muted">{detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
