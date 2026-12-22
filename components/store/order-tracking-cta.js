import Link from 'next/link';

function OrderIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-3.5 w-3.5 ${className}`}
      aria-hidden="true"
    >
      <path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z" />
      <path d="m4 8.5 8 4.5 8-4.5M12 13v7" />
    </svg>
  );
}

function ArrowIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-3.5 w-3.5 ${className}`}
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

export default function OrderTrackingCta() {
  return (
    <div className="container-page flex justify-center py-4 md:py-5">
      <Link
        href="/seguimiento"
        className="group inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-brand-ink px-4 py-2.5 text-xs font-extrabold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-brand-ink/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 sm:px-5 sm:text-sm"
      >
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-orange text-white transition group-hover:bg-brand-orange-ink">
          <OrderIcon />
        </span>
        Seguí tu pedido
        <ArrowIcon className="transition group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}
