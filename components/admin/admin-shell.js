'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuthStore } from '@/lib/auth-store';

const STAFF_ROLES = ['admin', 'editor', 'operador'];

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', ready: true },
  { href: '/admin/estadisticas', label: 'Estadísticas', ready: true, roles: ['admin'] },
  { href: '/admin/marketing', label: 'Emails y promociones', ready: true, roles: ['admin'] },
  { href: '/admin/catalogo', label: 'Catálogo', ready: true },
  { href: '/admin/precios-kg', label: 'Precios por kg', ready: true, roles: ['admin', 'editor'] },
  { href: '/admin/categorias-productos', label: 'Categorías por producto', ready: true, roles: ['admin', 'editor'] },
  { href: '/admin/medios', label: 'Medios', ready: true },
  { href: '/admin/pedidos', label: 'Pedidos', ready: true },
  { href: '/admin/suscripciones', label: 'Suscripciones', ready: true },
  { href: '/admin/contenido', label: 'Contenido', ready: true, roles: ['admin', 'editor'] },
  { href: '/admin/apariencia', label: 'Apariencia', ready: true, roles: ['admin', 'editor'] },
  { href: '/admin/clientes', label: 'Clientes', ready: true, roles: ['admin'] },
  { href: '/admin/usuarios', label: 'Usuarios', ready: true, roles: ['admin'] },
  { href: '/admin/configuracion', label: 'Configuración', ready: true, roles: ['admin', 'editor'] },
];

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface">
      <div
        className="h-10 w-10 animate-spin rounded-full border-4 border-border border-t-primary"
        role="status"
        aria-label="Cargando panel"
      />
    </div>
  );
}

function NavList({ pathname, onNavigate, role }) {
  return (
    <nav className="space-y-1" aria-label="Secciones del panel">
      {NAV_ITEMS.filter((item) => !item.roles || item.roles.includes(role)).map((item) => {
        const isActive =
          pathname === item.href ||
          (item.href !== '/admin' && pathname.startsWith(`${item.href}/`));

        if (!item.ready) {
          return (
            <div
              key={item.href}
              className="flex items-center justify-between rounded-base px-3 py-2 text-sm text-muted"
              aria-disabled="true"
            >
              <span>{item.label}</span>
              <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                Pronto
              </span>
            </div>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center rounded-base px-3 py-2 text-sm font-semibold transition ${
              isActive
                ? 'bg-primary text-white'
                : 'text-text hover:bg-surface hover:text-primary'
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const status = useAuthStore((state) => state.status);
  const fetchMe = useAuthStore((state) => state.fetchMe);
  const logout = useAuthStore((state) => state.logout);

  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    if (!isLoginPage && status === 'idle') {
      fetchMe();
    }
  }, [fetchMe, isLoginPage, status]);

  useEffect(() => {
    if (!isLoginPage && status === 'anonymous') {
      router.replace('/admin/login');
    }
  }, [isLoginPage, router, status]);

  // Los navegadores del equipo que usan el panel quedan excluidos del conteo
  // por defecto (se puede desactivar desde Estadísticas).
  useEffect(() => {
    if (!user || !STAFF_ROLES.includes(user.role) || typeof window === 'undefined') return;
    try {
      if (window.localStorage.getItem('poroto-analytics-optout') === null) {
        window.localStorage.setItem('poroto-analytics-optout', '1');
      }
    } catch (error) {
      // Si el navegador bloquea localStorage, no afecta el funcionamiento del panel.
    }
  }, [user]);

  if (isLoginPage) {
    return children;
  }

  if (status === 'idle' || status === 'loading' || status === 'anonymous' || !user) {
    return <LoadingScreen />;
  }

  if (!STAFF_ROLES.includes(user.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface px-4">
        <div className="surface-card max-w-md p-8 text-center">
          <p className="text-sm font-bold uppercase tracking-wide text-error">Acceso restringido</p>
          <h1 className="mt-2 text-2xl font-extrabold">Tu cuenta no tiene acceso al panel</h1>
          <p className="mt-2 text-sm text-muted">
            Si necesitás permisos, contactá a un administrador de la tienda.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <button type="button" onClick={logout} className="btn-primary">
              Cerrar sesión
            </button>
            <Link href="/" className="btn-outline">
              Volver a la tienda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    router.replace('/admin/login');
  };

  return (
    <div className="min-h-screen bg-surface">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-background lg:flex">
        <div className="flex h-16 items-center border-b border-border px-5">
          <Link href="/admin" className="text-lg font-extrabold text-primary">
            Panel
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <NavList pathname={pathname} role={user.role} />
        </div>

        <div className="border-t border-border p-4">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="truncate text-xs text-muted">{user.email}</p>
          <span className="mt-2 inline-flex rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">
            {user.role}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 w-full rounded-base border border-border px-3 py-2 text-xs font-semibold text-text transition hover:border-error hover:text-error"
          >
            Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-4 px-4 md:px-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Administración</p>
              <p className="text-sm font-semibold">{user.name}</p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-base border border-border px-3 py-2 text-xs font-semibold transition hover:border-error hover:text-error lg:hidden"
            >
              Salir
            </button>
          </div>

          <div className="overflow-x-auto border-t border-border px-2 py-2 lg:hidden">
            <NavList pathname={pathname} role={user.role} />
          </div>
        </header>

        <main className="p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
