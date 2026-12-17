'use client';

import { usePathname } from 'next/navigation';

const NETWORKS = [
  {
    key: 'whatsapp',
    label: 'WhatsApp',
    buildUrl: ({ url, title }) =>
      `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
  },
  {
    key: 'facebook',
    label: 'Facebook',
    buildUrl: ({ url }) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  },
  {
    key: 'x',
    label: 'X',
    buildUrl: ({ url, title }) =>
      `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
  },
  {
    key: 'telegram',
    label: 'Telegram',
    buildUrl: ({ url, title }) =>
      `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
  },
];

export default function ShareLinks({ siteUrl, title = 'Poroto Petshop' }) {
  const pathname = usePathname() || '/';
  const base = String(siteUrl || '').replace(/\/+$/, '');
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const url = `${base}${cleanPath === '/' ? '/' : cleanPath}`;

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      <span className="text-[11px] font-extrabold uppercase tracking-wide text-muted">
        Compartir
      </span>
      {NETWORKS.map((network) => (
        <a
          key={network.key}
          href={network.buildUrl({ url, title })}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-semibold text-muted transition hover:border-primary hover:text-primary-ink"
        >
          {network.label}
        </a>
      ))}
    </div>
  );
}
