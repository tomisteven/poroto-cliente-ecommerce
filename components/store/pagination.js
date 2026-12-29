import Link from 'next/link';

export default function Pagination({ pagination, basePath = '/productos', params = {} }) {
  if (!pagination || pagination.pages <= 1) return null;

  const build = (page) => {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (key === 'page') return;
      if (Array.isArray(value)) return;
      if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
    });
    if (page > 1) search.set('page', String(page));
    const qs = search.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const pages = Array.from({ length: pagination.pages }, (_, index) => index + 1).filter(
    (page) => page === 1 || page === pagination.pages || Math.abs(page - pagination.page) <= 2
  );

  return (
    <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="Paginación">
      {pagination.page > 1 ? <Link href={build(pagination.page - 1)} className="btn-outline px-3 py-2">Anterior</Link> : null}
      {pages.map((page, index) => {
        const previous = pages[index - 1];
        return (
          <span key={page} className="flex items-center gap-2">
            {previous && page - previous > 1 ? <span className="text-muted">…</span> : null}
            <Link
              href={build(page)}
              className={page === pagination.page ? 'btn-primary px-3 py-2' : 'btn-outline px-3 py-2'}
            >
              {page}
            </Link>
          </span>
        );
      })}
      {pagination.page < pagination.pages ? <Link href={build(pagination.page + 1)} className="btn-outline px-3 py-2">Siguiente</Link> : null}
    </nav>
  );
}
