'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { href: '/admin/catalogo', label: 'Productos', nested: ['/admin/catalogo/productos'] },
  { href: '/admin/catalogo/ordenar', label: 'Ordenar', nested: ['/admin/catalogo/ordenar'] },
  { href: '/admin/catalogo/categorias', label: 'Categorías' },
  { href: '/admin/catalogo/marcas', label: 'Marcas' },
  { href: '/admin/catalogo/etiquetas', label: 'Etiquetas' },
  { href: '/admin/medios', label: 'Medios' },
];

export default function CatalogTabs() {
  const pathname = usePathname();

  return (
    <div className="overflow-x-auto border-b border-border">
      <nav className="-mb-px flex min-w-max gap-1" aria-label="Catálogo">
        {TABS.map((tab) => {
          const isActive =
            pathname === tab.href ||
            (tab.nested || []).some((prefix) => pathname.startsWith(`${prefix}/`));

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`shrink-0 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold transition ${
                isActive
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted hover:text-text'
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
