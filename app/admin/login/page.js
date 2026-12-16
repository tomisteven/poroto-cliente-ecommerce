'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/auth-store';

const STAFF_ROLES = ['admin', 'editor', 'operador'];
const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'Poroto Petshop';

export default function AdminLoginPage() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const logout = useAuthStore((state) => state.logout);
  const clearError = useAuthStore((state) => state.clearError);
  const status = useAuthStore((state) => state.status);
  const pending = useAuthStore((state) => state.pending);
  const user = useAuthStore((state) => state.user);
  const storeError = useAuthStore((state) => state.error);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    clearError();
  }, [clearError]);

  useEffect(() => {
    if (status === 'authenticated' && user && STAFF_ROLES.includes(user.role)) {
      router.replace('/admin');
    }
  }, [router, status, user]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLocalError('');

    try {
      const loggedUser = await login(email.trim(), password);

      if (!STAFF_ROLES.includes(loggedUser.role)) {
        setLocalError('Esta cuenta no tiene permisos para acceder al panel.');
      }
    } catch (error) {
      // El store ya guarda el mensaje de error para mostrarlo.
    }
  };

  if (status === 'authenticated' && user && !STAFF_ROLES.includes(user.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface px-4">
        <div className="surface-card max-w-md p-8 text-center">
          <p className="text-sm font-bold uppercase tracking-wide text-error">Acceso restringido</p>
          <h1 className="mt-2 text-2xl font-extrabold">Esta cuenta no tiene acceso al panel</h1>
          <p className="mt-2 text-sm text-muted">
            Ingresá con una cuenta de administrador, editor u operador.
          </p>
          <button
            type="button"
            onClick={async () => {
              await logout();
              setLocalError('');
            }}
            className="btn-primary mt-6 w-full"
          >
            Cerrar sesión
          </button>
          <Link href="/" className="mt-3 inline-block text-sm font-semibold text-primary">
            Volver a la tienda
          </Link>
        </div>
      </div>
    );
  }

  const errorMessage = localError || storeError;
  const isLoading = pending || status === 'loading';

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-primary p-12 text-primary-contrast lg:flex lg:flex-col lg:justify-between">
        <p className="text-2xl font-extrabold">{siteName}</p>

        <div className="max-w-md">
          <p className="text-sm font-bold uppercase tracking-widest text-white/70">
            Panel de administración
          </p>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight">
            Gestioná tu tienda sin tocar código.
          </h1>
          <p className="mt-4 text-base leading-7 text-white/85">
            Productos, pedidos, contenido y configuración en un solo lugar.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-white/85">
            <li>Catálogo con bolsas cerradas y alimento fraccionado.</li>
            <li>Pedidos, stock y medios de pago de Argentina.</li>
            <li>Contenido y estilos editables desde el panel.</li>
          </ul>
        </div>

        <p className="text-xs text-white/60">
          Acceso exclusivo del equipo de la tienda. Todas las acciones quedan registradas.
        </p>
      </div>

      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <p className="text-lg font-extrabold text-primary lg:hidden">{siteName}</p>
          <h2 className="mt-4 text-2xl font-extrabold lg:mt-0">Ingresar al panel</h2>
          <p className="mt-2 text-sm text-muted">
            Usá tu email y contraseña de administrador.
          </p>

          {errorMessage ? (
            <div
              role="alert"
              className="mt-5 rounded-base border border-error/30 bg-error/10 px-4 py-3 text-sm font-medium text-error"
            >
              {errorMessage}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="field-label">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="field-input"
                placeholder="admin@porotopetshop.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="field-label">
                Contraseña
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="field-input"
                placeholder="Tu contraseña"
              />
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary w-full">
              {isLoading ? 'Ingresando...' : 'Ingresar'}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between text-sm">
            <Link href="/" className="font-semibold text-muted transition hover:text-primary">
              Volver a la tienda
            </Link>
            <span className="text-xs text-muted">Solo personal autorizado</span>
          </div>
        </div>
      </div>
    </div>
  );
}
