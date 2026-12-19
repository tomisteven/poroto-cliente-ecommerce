import Link from 'next/link';
import TrackingLookupForm from '@/components/store/tracking-lookup-form';
import { buildMetadata } from '@/lib/seo';
import { getPublicSettings } from '@/lib/settings';

export async function generateMetadata() {
  return buildMetadata({
    title: 'Seguí tu pedido en tiempo real | Poroto Petshop',
    description:
      'Seguí el estado de tu pedido de Poroto Petshop sin crear cuenta. Ingresá tu número de pedido y el email, teléfono o DNI con el que compraste para ver el pago, la preparación y la entrega.',
    path: '/seguimiento',
    absoluteTitle: true,
  });
}

const FEATURES = [
  {
    title: 'Estado en vivo',
    text: 'La pantalla se actualiza sola cada 15 segundos y también podés refrescarla cuando quieras.',
    tone: 'bg-brand-sun/45 text-brand-orange-ink',
  },
  {
    title: 'Pago y entrega claros',
    text: 'Ves el medio de pago, los datos para transferir, el comprobante y la dirección de entrega o retiro.',
    tone: 'bg-brand-mint text-brand-teal-ink',
  },
  {
    title: 'Historial completo',
    text: 'Cada cambio de estado queda registrado con fecha y hora para que sepas qué pasó y qué sigue.',
    tone: 'bg-brand-lilac text-brand-purple-ink',
  },
  {
    title: 'Sin registro',
    text: 'No hace falta crear una cuenta ni recordar contraseñas: verificás con el dato de tu compra.',
    tone: 'bg-brand-rose text-brand-coral-ink',
  },
];

export default async function TrackingPage({ searchParams }) {
  const [settings, query] = await Promise.all([getPublicSettings(), searchParams]);
  const site = settings?.site || {};
  const initialOrderNumber = typeof query?.pedido === 'string' ? query.pedido : '';
  const rawWhatsapp =
    site?.whatsapp?.number || site?.business?.whatsapp || site?.business?.phone || '';
  const whatsappDigits = String(rawWhatsapp).replace(/\D/g, '');
  const whatsappLink = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent('Hola, quiero consultar por mi pedido.')}`
    : '';

  return (
    <div className="relative overflow-hidden bg-brand-cream">
      <span
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-sun/40 blur-3xl"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-brand-teal/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="container-page relative py-8 sm:py-12 lg:py-16">
        <nav aria-label="Miga de pan" className="text-xs font-bold text-brand-ink/55">
          <Link href="/" className="transition hover:text-brand-ink">
            Inicio
          </Link>
          <span className="mx-1.5" aria-hidden="true">
            /
          </span>
          <span className="text-brand-ink/80">Seguimiento de pedidos</span>
        </nav>

        <div className="mt-6 grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-orange/25 bg-white px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand-orange-ink shadow-sm">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-teal opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-teal" />
              </span>
              Seguimiento en tiempo real
            </p>
            <h1 className="mt-4 text-3xl font-black leading-[1.08] text-balance text-brand-ink sm:text-4xl lg:text-5xl">
              Seguí tu pedido{' '}
              <span className="text-brand-orange-ink">sin crear una cuenta</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-brand-ink/70 sm:text-base">
              Ingresá tu número de pedido y el email, teléfono o DNI con el que compraste. Vas a
              ver el estado actualizado al instante, el historial, el pago y la entrega.
            </p>
          </div>

          <div className="rounded-[2rem] border border-brand-ink/5 bg-white p-5 shadow-lift sm:p-7">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-orange-ink">
              Consultá tu pedido
            </p>
            <h2 className="mt-1 text-2xl font-black text-brand-ink">¿Cómo va tu compra?</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Completá estos dos datos. Si venís desde el email o el checkout de Poroto, el link
              ya te deja adentro.
            </p>
            <TrackingLookupForm
              variant="page"
              initialOrderNumber={initialOrderNumber}
              className="mt-5"
            />
            <div className="mt-5 rounded-2xl bg-brand-cream/70 p-4 text-xs leading-5 text-brand-ink/70">
              <p className="font-extrabold text-brand-ink">¿Dónde encuentro mi número de pedido?</p>
              <p className="mt-1">
                Está en el email de confirmación y en el mensaje de WhatsApp, con el formato{' '}
                <strong className="text-brand-ink">PP-20261219-1234</strong>.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <article
              key={feature.title}
              className="rounded-[1.35rem] border border-white/80 bg-white/80 p-4 shadow-soft backdrop-blur-sm"
            >
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${feature.tone}`}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
              </span>
              <h2 className="mt-2.5 text-sm font-black text-brand-ink">{feature.title}</h2>
              <p className="mt-1 text-xs leading-5 text-brand-ink/65">{feature.text}</p>
            </article>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 rounded-[1.5rem] border border-brand-ink/5 bg-white/75 px-5 py-4 text-sm text-brand-ink/70 backdrop-blur-sm sm:flex-row sm:items-center">
          <p>
            <strong className="text-brand-ink">¿No tenés tu número de pedido a mano?</strong>{' '}
            Escribinos y te lo pasamos.
          </p>
          <div className="flex flex-wrap gap-2">
            {whatsappLink ? (
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-full bg-brand-ink px-4 py-2 text-xs font-extrabold text-white transition hover:bg-brand-ink/90"
              >
                Escribinos por WhatsApp
              </a>
            ) : null}
            <Link
              href="/cuenta"
              className="inline-flex items-center rounded-full border border-brand-ink/10 bg-white px-4 py-2 text-xs font-extrabold text-brand-ink transition hover:border-brand-orange hover:text-brand-orange-ink"
            >
              Ver mis pedidos en Mi cuenta
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
