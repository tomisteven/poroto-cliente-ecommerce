'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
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

function MenuIcon({ className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function CloseIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function LogoutIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4" />
      <path d="M15 16l4-4-4-4M19 12H9" />
    </svg>
  );
}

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

function isItemActive(pathname, href) {
  return pathname === href || (href !== '/admin' && pathname.startsWith(`${href}/`));
}

function currentSectionLabel(pathname) {
  const match = NAV_ITEMS.filter((item) => isItemActive(pathname, item.href)).sort(
    (a, b) => b.href.length - a.href.length
  )[0];
  return match?.label || 'Panel';
}

function NavList({ pathname, onNavigate, role }) {
  return (
    <nav className="space-y-1" aria-label="Secciones del panel">
      {NAV_ITEMS.filter((item) => !item.roles || item.roles.includes(role)).map((item) => {
        const isActive = isItemActive(pathname, item.href);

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
            aria-current={isActive ? 'page' : undefined}
            className={`flex items-center rounded-base px-3 py-2.5 text-sm font-semibold transition lg:py-2 ${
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

  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const drawerRef = useRef(null);
  const closeButtonRef = useRef(null);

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

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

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

  useEffect(() => {
    if (!menuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 30);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const container = drawerRef.current;
      if (!container) return;
      const focusable = Array.from(
        container.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((node) => node.getClientRects().length > 0);
      if (!focusable.length) {
        event.preventDefault();
        container.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey) {
        if (document.activeElement === first || document.activeElement === container) {
          event.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [menuOpen]);

  if (isLoginPage) {
    return children;
  }

  if (status === 'idle' || status === 'loading' || status === 'anonymous' || !user) {
    return <LoadingScreen />;
  }

  if (!STAFF_ROLES.includes(user.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface px-4 py-10">
        <div className="surface-card w-full max-w-md p-6 text-center sm:p-8">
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
    setMenuOpen(false);
    await logout();
    router.replace('/admin/login');
  };

  const sectionLabel = currentSectionLabel(pathname);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-surface">
      <aside
        className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-background lg:flex"
        aria-label="Menú del panel"
      >
        <div className="flex h-16 shrink-0 items-center border-b border-border px-5">
          <Link href="/admin" className="text-lg font-extrabold text-primary">
            Panel
          </Link>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <NavList pathname={pathname} role={user.role} />
        </div>

        <div className="shrink-0 border-t border-border p-4">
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

      <div className="min-w-0 lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
          <div className="flex h-14 items-center justify-between gap-2 px-3 sm:h-16 sm:gap-3 sm:px-4 md:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Abrir menú del panel"
                aria-haspopup="dialog"
                aria-expanded={menuOpen}
                aria-controls="admin-mobile-menu"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-base border border-border bg-background text-text transition hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 lg:hidden"
              >
                <MenuIcon />
              </button>
              <div className="min-w-0">
                <p className="hidden text-[11px] font-bold uppercase tracking-wide text-muted sm:block">
                  Administración
                </p>
                <p className="truncate text-sm font-extrabold leading-5 sm:text-base">
                  {sectionLabel}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="hidden max-w-[180px] truncate text-xs font-semibold text-muted xl:block">
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-10 items-center gap-1.5 rounded-base border border-border px-3 text-xs font-semibold transition hover:border-error hover:text-error lg:hidden"
              >
                <LogoutIcon />
                Salir
              </button>
            </div>
          </div>
        </header>

        <main className="min-w-0 p-3 sm:p-4 md:p-6 lg:p-8">{children}</main>
      </div>

      {menuOpen ? (
        <div className="fixed inset-0 z-[60] lg:hidden" role="presentation">
          <div
            className="admin-drawer-backdrop absolute inset-0 bg-text/50 backdrop-blur-sm"
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
          />
          <div
            ref={drawerRef}
            id="admin-mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menú del panel"
            tabIndex={-1}
            className="admin-drawer-panel absolute inset-y-0 left-0 flex w-[min(20rem,calc(100vw-3rem))] max-w-[86vw] flex-col bg-background shadow-2xl outline-none"
          >
            <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border px-4">
              <div className="min-w-0">
                <Link
                  href="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="text-lg font-extrabold text-primary"
                >
                  Panel
                </Link>
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Administración</p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Cerrar menú"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border text-muted transition hover:border-error hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <CloseIcon />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
              <NavList
                pathname={pathname}
                role={user.role}
                onNavigate={() => setMenuOpen(false)}
              />
            </div>

            <div className="shrink-0 border-t border-border p-4">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-muted">{user.email}</p>
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <span className="inline-flex rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">
                  {user.role}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-base border border-border px-3 py-2 text-xs font-semibold text-text transition hover:border-error hover:text-error"
                >
                  <LogoutIcon />
                  Cerrar sesión
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
