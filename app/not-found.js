import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4">
      <div className="surface-card max-w-lg p-8 text-center">
        <p className="text-sm font-bold uppercase tracking-wide text-primary">Error 404</p>
        <h1 className="mt-2 text-3xl font-extrabold">No encontramos esta página</h1>
        <p className="mt-3 text-muted">
          Puede que el enlace haya cambiado o que la página ya no exista.
        </p>
        <Link href="/" className="btn-primary mt-6">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
