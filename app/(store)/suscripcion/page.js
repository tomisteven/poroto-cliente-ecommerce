import Image from 'next/image';
import Link from 'next/link';
import JsonLd from '@/components/seo/json-ld';
import { formatCurrency, formatNumber } from '@/lib/format';
import { buildFaqJsonLd } from '@/lib/seo';
import { getPublicSettings } from '@/lib/settings';
import { getStoreSubscriptions } from '@/lib/storefront';

export const metadata = {
  title: 'Club Suscripciones Poroto | Suscripción mensual con BOX semanal para tu gato',
  description:
    'Suscripción mensual con entrega semanal: 1 BOX por semana (4 entregas al mes). Piedras sanitarias, comida y accesorios para tu gato, con cantidades por semana. Planes desde $20.000/mes, envío gratis desde $30.000 y cancela cuando quieras.',
  keywords: [
    'piedritas sanitarias para gatos',
    'piedras sanitarias a domicilio',
    'suscripción comida para gatos',
    'suscripción mensual para gatos',
    'suscripción semanal para gatos',
    'box semanal para gatos',
    'programa de suscripciones petshop',
  ],
  alternates: {
    canonical: '/suscripcion',
  },
  openGraph: {
    title: 'Club Suscripciones Poroto | Con tu suscripción te olvidás de que te falten las piedras y comidas',
    description:
      'Suscripción mensual con entrega semanal: 1 BOX por semana (4 al mes). Piedras sanitarias, comida y accesorios para tu gato, con cantidades por semana.',
    url: '/suscripcion',
    type: 'website',
  },
};

const FAQS = [
  {
    question: '¿Cómo funciona la suscripción mensual?',
    answer:
      'Te llega 1 BOX por semana, es decir, 4 entregas al mes. El precio del plan es mensual y las cantidades indicadas en cada plan son por semana.',
  },
  {
    question: '¿Qué incluye cada plan?',
    answer:
      'Cada plan detalla sus cantidades por semana. Por ejemplo, Piedras Premium incluye 3 kg de piedras sanitarias por semana (12 kg al mes), 1 kg de maderitas por semana y 1 juguete por semana. En los combos con comida, la comida también se indica por semana.',
  },
  {
    question: '¿Puedo elegir otra frecuencia?',
    answer:
      'Sí. En el BOX a medida elegís la frecuencia: todas las semanas o cada 1, 2, 4, 6 u 8 semanas. Las cantidades que armás son las de cada BOX.',
  },
  {
    question: '¿Cómo pago?',
    answer:
      'El precio publicado es mensual y se reparte entre las entregas: 4 BOX semanales en los planes fijos, o la frecuencia que elijas en el BOX a medida. Coordinamos el medio de pago por WhatsApp.',
  },
  {
    question: '¿Cuánto sale el envío?',
    answer:
      'Es gratis en planes de $30.000 por mes o más. En el resto sale $1.500 por zona.',
  },
  {
    question: '¿Puedo pausar o cancelar cuando quiera?',
    answer:
      'Sí. Podés pausar, saltear una entrega, cambiar el día o cancelar sin penalidad hasta 48 horas antes del armado de cada entrega.',
  },
];

const CATEGORY_THEMES = {
  piedras: {
    icon: SparklesIcon,
    description: 'Piedritas y maderitas en tu BOX SEMANAL, sin salir de casa.',
    tone: 'bg-brand-mint text-brand-teal',
  },
  'piedras-comida': {
    icon: BagIcon,
    description:
      'Comida y piedritas en tu BOX SEMANAL, con envío gratis. El precio depende de la comida que elijas.',
    tone: 'bg-brand-sun text-brand-ink',
  },
  'completo-accesorios': {
    icon: HomeIcon,
    description:
      'Comida, piedras, accesorios y litera en tu BOX SEMANAL para que no tengas que pensar en nada.',
    tone: 'bg-brand-lilac text-brand-purple',
  },
  otros: {
    icon: PawIcon,
    description: 'Opciones adicionales del programa de suscripciones.',
    tone: 'bg-brand-cream text-brand-clay',
  },
};

const STEPS = [
  {
    step: '01',
    title: 'Elegí tu plan',
    text: 'Piedritas, combo con comida o BOX a medida.',
  },
  {
    step: '02',
    title: 'Contanos de tu gato',
    text: 'Edad, peso, qué come y si tiene restricciones.',
  },
  {
    step: '03',
    title: 'Elegí día y frecuencia',
    text: 'En planes fijos, 1 BOX por semana. En el BOX a medida, la frecuencia que elijas.',
  },
  {
    step: '04',
    title: 'Recibí y relajate',
    text: 'Pausá, salteá una entrega o cambiala cuando lo necesites.',
  },
];

function categoryTheme(category) {
  return CATEGORY_THEMES[category?.slug] || CATEGORY_THEMES.otros;
}

function isWeeklyFixedPlan(plan) {
  const frequencies = (plan.frequencies || []).map(Number).filter(Boolean);
  const frequency =
    Number(plan.deliveryFrequencyWeeks) ||
    (frequencies.length === 1 ? frequencies[0] : 0);
  return (
    !plan.isCustom &&
    (plan.billingPeriod || 'monthly') === 'monthly' &&
    frequency === 1
  );
}

function isMonthlyBilledPlan(plan) {
  return !plan.isCustom && (plan.billingPeriod || 'monthly') === 'monthly';
}

function pricePeriodLabel(plan) {
  return isMonthlyBilledPlan(plan) ? 'por mes' : 'por entrega';
}

function planStartingPrice(plan) {
  const fixed = Number(plan.price) || 0;
  if (fixed > 0) return fixed;
  const variantPrices = (plan.priceVariants || [])
    .map((variant) => Number(variant.price) || 0)
    .filter((value) => value > 0);
  return variantPrices.length ? Math.min(...variantPrices) : 0;
}

function whatsappLink(whatsapp, message) {
  if (!whatsapp?.enabled || !whatsapp?.number) return null;
  const number = String(whatsapp.number).replace(/\D/g, '');
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function priceLabel(plan) {
  const fixed = Number(plan.price) || 0;
  if (fixed > 0) return formatCurrency(fixed);
  const variantPrices = (plan.priceVariants || [])
    .map((variant) => Number(variant.price) || 0)
    .filter((value) => value > 0);
  if (variantPrices.length) {
    return `Desde ${formatCurrency(Math.min(...variantPrices))}`;
  }
  return 'A cotizar';
}

function frequencyLabel(plan) {
  if (isWeeklyFixedPlan(plan)) return 'BOX semanal · 4 entregas al mes';
  const frequencies = (plan.frequencies || []).map(Number).filter(Boolean).sort((a, b) => a - b);
  if (!frequencies.length) return 'Frecuencia a elección';
  if (frequencies.length === 1) {
    return `Cada ${frequencies[0]} semana${frequencies[0] === 1 ? '' : 's'}`;
  }
  return `Cada ${frequencies.slice(0, -1).join(', ')} u ${frequencies.at(-1)} semanas`;
}

function planBadge(plan) {
  if (plan.slug === 'piedras-premium') return 'Mejor precio por kilo';
  if (plan.slug === 'piedras-comida-premium') return 'Recomendado';
  return plan.isFeatured ? 'Recomendado' : '';
}

function planItems(plan) {
  const included = (plan.includedItems || []).filter(Boolean);
  if (included.length) return included;
  return (plan.templateItems || []).map((item) => item.label).filter(Boolean);
}

function joinList(values, fallback) {
  const list = (values || []).filter(Boolean);
  return list.length ? list.join(' · ') : fallback;
}

function ArrowUpRightIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

function CheckIcon({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m5 12 4.5 4.5L19 7" />
    </svg>
  );
}

function BagIcon({ className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5.5 8h13l-1 12h-11l-1-12Z" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
      <path d="M9 12h6" />
    </svg>
  );
}

function SparklesIcon({ className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
      <path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" />
    </svg>
  );
}

function PawIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="7" cy="8" r="1.7" />
      <circle cx="12" cy="6.5" r="1.7" />
      <circle cx="17" cy="8" r="1.7" />
      <path d="M12 11c-3.2 0-6 2.5-6 5.2 0 1.6 1.4 2.4 2.9 2 1-.3 2-.9 3.1-.9s2.1.6 3.1.9c1.5.4 2.9-.4 2.9-2C18 13.5 15.2 11 12 11Z" />
    </svg>
  );
}

function HomeIcon({ className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m3 11 9-8 9 8" />
      <path d="M5 10v10h14V10" />
    </svg>
  );
}

function TruckIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 7h11v9H3z" />
      <path d="M14 10h4l3 3v3h-7z" />
      <circle cx="7" cy="18" r="1.6" />
      <circle cx="18" cy="18" r="1.6" />
    </svg>
  );
}

function PlanCard({ plan, comingSoon, site }) {
  const items = planItems(plan);
  const badge = planBadge(plan);
  const hasPrice = Number(plan.price) > 0 || Boolean(plan.priceVariants?.length);
  const featured = Boolean(plan.isFeatured || badge);
  const planWhatsapp = whatsappLink(
    site.whatsapp,
    comingSoon
      ? `Hola, quiero que me avisen cuando esté disponible el plan ${plan.name} del club de suscripciones.`
      : `Hola, quiero suscribirme al plan ${plan.name}.`
  );

  return (
    <article
      className={`flex h-full flex-col rounded-[1.5rem] border bg-white p-5 transition duration-300 hover:-translate-y-0.5 hover:shadow-soft ${
        featured
          ? 'border-brand-orange/40 shadow-[0_18px_45px_-32px_rgba(252,139,44,0.65)]'
          : 'border-brand-ink/10'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-brand-ink/40">
            {plan.category?.name || 'Suscripción'}
          </p>
          <h3 className="mt-1 text-lg font-black leading-tight tracking-[-0.02em] text-brand-ink">
            {plan.name}
          </h3>
        </div>
        {badge ? (
          <span className="shrink-0 rounded-full bg-brand-orange/10 px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-wide text-brand-orange">
            {badge}
          </span>
        ) : null}
      </div>

      <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-brand-teal">
        {frequencyLabel(plan)}
      </p>
      <p className="mt-2.5 text-[13px] leading-5 text-brand-ink/55">{plan.description}</p>

      <div className="mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
        <p className="text-2xl font-black leading-none tracking-[-0.03em] text-brand-ink">
          {priceLabel(plan)}
        </p>
        <span className="text-[11px] font-semibold text-brand-ink/40">
          {hasPrice ? pricePeriodLabel(plan) : 'según los productos'}
        </span>
      </div>

      {items.length ? (
        <ul className="mt-4 flex-1 space-y-1.5 text-xs leading-4 text-brand-ink/70">
          {items.map((item) => (
            <li key={item} className="flex gap-2">
              <CheckIcon className="mt-0.5 h-3 w-3 shrink-0 text-brand-orange" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-4">
        {comingSoon ? (
          planWhatsapp ? (
            <a
              href={planWhatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-brand-ink px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-brand-orange"
            >
              Quiero que me avisen
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </a>
          ) : (
            <Link
              href="/contacto"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-brand-ink px-4 py-2.5 text-xs font-extrabold text-white"
            >
              Quiero que me avisen
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </Link>
          )
        ) : (
          <Link
            href={`/suscripcion/plan/${encodeURIComponent(plan.slug)}`}
            className={`group inline-flex w-full items-center justify-between gap-2 rounded-full px-4 py-2.5 text-xs font-extrabold text-white transition ${
              featured ? 'bg-brand-orange hover:bg-brand-orange/90' : 'bg-brand-ink hover:bg-brand-orange'
            }`}
          >
            <span>Quiero este plan</span>
            <ArrowUpRightIcon className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        )}
      </div>
    </article>
  );
}

function CustomPlanStrip({ plan }) {
  const discount = Number(plan.discountPercent) || 25;

  return (
    <Link
      href="/suscripcion/personalizada"
      className="group mb-7 flex flex-col gap-3 rounded-[1.5rem] border border-brand-ink/10 bg-white p-4 shadow-soft transition hover:-translate-y-0.5 hover:border-brand-orange/30 sm:flex-row sm:items-center sm:justify-between sm:px-5"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-sun text-brand-ink">
          <SparklesIcon className="h-4 w-4" />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-orange px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-white">
              {discount}% OFF
            </span>
            <p className="text-sm font-black text-brand-ink">BOX a medida</p>
          </div>
          <p className="mt-0.5 text-xs leading-5 text-brand-ink/55">
            Elegí productos y cantidades. Vos elegís la frecuencia: todas las semanas o cada 1, 2,
            4, 6 u 8 semanas.
          </p>
        </div>
      </div>
      <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-brand-ink px-4 py-2 text-[11px] font-extrabold text-white transition group-hover:bg-brand-orange sm:self-auto">
        Armar mi BOX
        <ArrowUpRightIcon className="h-3.5 w-3.5" />
      </span>
    </Link>
  );
}

export default async function SubscriptionsPage() {
  const [settingsData, subscriptionsData] = await Promise.all([
    getPublicSettings(),
    getStoreSubscriptions(),
  ]);

  const site = settingsData?.site || {};
  const business = site.business || {};
  const plans = (subscriptionsData?.plans || []).filter((plan) => plan.isActive !== false);
  const customPlan = plans.find((plan) => plan.isCustom);
  const standardPlans = plans.filter((plan) => !plan.isCustom);
  const groupsByCategory = new Map();
  for (const plan of standardPlans) {
    const key = plan.category?.slug || 'otros';
    if (!groupsByCategory.has(key)) {
      groupsByCategory.set(key, {
        key,
        name: plan.category?.name || 'Otros planes',
        description: plan.category?.description || '',
        order: Number(plan.category?.order) || 999,
        plans: [],
      });
    }
    groupsByCategory.get(key).plans.push(plan);
  }
  const categoryGroups = [...groupsByCategory.values()]
    .map((group) => {
      const prices = group.plans.map(planStartingPrice).filter((price) => price > 0);
      return {
        ...group,
        theme: categoryTheme({ slug: group.key }),
        from: prices.length ? Math.min(...prices) : 0,
      };
    })
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
  const settings = subscriptionsData?.settings || {};
  const faqJsonLd = buildFaqJsonLd([{ category: 'Suscripciones', items: FAQS }]);
  const generalWhatsapp = whatsappLink(
    site.whatsapp,
    'Hola, quiero información sobre las suscripciones de Poroto Petshop.'
  );
  const comingSoonWhatsapp = whatsappLink(
    site.whatsapp,
    'Hola, quiero que me avisen cuando esté disponible el club de suscripciones.'
  );
  const comingSoon = Boolean(settings.comingSoon);
  const freeShippingMin = Number(settings.freeShippingMin) || 30000;
  const shippingFee = Number(settings.shippingFee) || 1500;
  const heroImage = settings.heroImage?.url ? settings.heroImage : null;
  const cutoffHours = Number(settings.cutoffHours) || 0;
  const deliveryDays = (
    settings.deliveryDays?.length ? settings.deliveryDays : ['Lunes', 'Viernes']
  ).join(' o ');

  return (
    <div className="bg-brand-cream">
      <JsonLd data={faqJsonLd} />

      <section className="bg-brand-cream">
        <div className="container-page">
          <div className="grid gap-7 py-7 sm:py-9 lg:grid-cols-[1.12fr_0.88fr] lg:items-center lg:gap-10 lg:py-10">
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-brand-ink/55">
                Club Suscripciones Poroto
              </p>
              <h1 className="mt-3 max-w-xl text-[1.85rem] font-black leading-[1.08] tracking-[-0.035em] text-brand-ink sm:text-[2.3rem] lg:text-[2.6rem]">
                Con tu suscripción, <span className="text-brand-orange">te olvidás</span> de que te
                falten las piedras y comidas.
              </h1>
              <p className="mt-3 max-w-lg text-sm leading-6 text-brand-ink/60 sm:text-base">
                Piedras sanitarias, comida y accesorios para tu gato en tu{' '}
                <strong className="font-extrabold text-brand-ink">BOX SEMANAL</strong>.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-brand-orange px-3 py-1.5 text-[11px] font-extrabold leading-4 text-white">
                  Suscripción mensual = 1 BOX por semana
                </span>
                <span className="rounded-full border border-brand-ink/10 bg-white/75 px-3 py-1.5 text-[11px] font-bold leading-4 text-brand-ink/60">
                  4 entregas al mes
                </span>
              </div>

              <p className="mt-4 text-xs font-bold leading-5 text-brand-ink/55">
                Desde ${formatNumber(20000)} al mes · Envío gratis desde $
                {formatNumber(freeShippingMin)} · Cancelá cuando quieras sin costo adicional
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                <a
                  href="#planes"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-brand-ink py-1.5 pl-5 pr-1.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-brand-ink/90"
                >
                  Ver planes y precios
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-sun text-brand-ink transition group-hover:bg-white">
                    <ArrowUpRightIcon className="h-4 w-4" />
                  </span>
                </a>
                <a
                  href="#faq"
                  className="text-sm font-bold text-brand-ink underline decoration-brand-ink/20 underline-offset-4 transition hover:decoration-brand-orange"
                >
                  Preguntas frecuentes
                </a>
              </div>
            </div>

            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.75rem] bg-[#efe5d7] sm:aspect-[5/4] lg:aspect-[4/3]">
              {heroImage ? (
                <Image
                  src={heroImage.url}
                  alt={heroImage.alt || 'Gato en el Club Poroto'}
                  fill
                  priority
                  sizes="(min-width: 1024px) 480px, 100vw"
                  className="object-cover"
                />
              ) : (
                <div
                  className="h-full w-full"
                  role="img"
                  aria-label="Espacio reservado para la foto del Club Poroto"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="planes" className="container-page scroll-mt-24 pb-10 pt-7 md:pb-12 md:pt-9">
        {customPlan && !comingSoon ? <CustomPlanStrip plan={customPlan} /> : null}

        <header className="flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-orange">
              {comingSoon ? 'Vista previa de planes' : 'Planes mensuales · BOX semanal'}
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-[-0.025em] text-brand-ink md:text-3xl">
              Elegí cuánto querés mimarlo
            </h2>
          </div>
          <p className="max-w-md text-xs leading-5 text-brand-ink/50 sm:text-right">
            Precio mensual con 1 BOX por semana (4 entregas al mes). Las cantidades de cada plan son
            por semana.
          </p>
        </header>

        {comingSoon ? (
          <div className="mt-5 flex flex-col gap-3 rounded-[1.4rem] border border-brand-sun/60 bg-brand-sun/25 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-orange">
                {settings.comingSoonBadge || 'Próximamente'}
              </p>
              <p className="mt-1 text-sm font-black text-brand-ink">
                {settings.comingSoonTitle || 'Estamos preparando el club de suscripciones'}
              </p>
              <p className="mt-1 text-xs leading-5 text-brand-ink/60">
                {settings.comingSoonText ||
                  'Muy pronto vas a poder elegir tu plan, armar tu BOX SEMANAL y recibir tu pedido en casa.'}
              </p>
            </div>
            {comingSoonWhatsapp ? (
              <a
                href={comingSoonWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-brand-ink px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-brand-orange"
              >
                Quiero que me avisen
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </a>
            ) : null}
          </div>
        ) : null}

        {!standardPlans.length ? (
          <div className="mt-8 rounded-[1.5rem] border border-brand-ink/10 bg-white p-7 text-center shadow-soft">
            <h3 className="text-lg font-black text-brand-ink">Estamos preparando los planes</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-brand-ink/55">
              Escribinos y te contamos las opciones disponibles para tu gato.
            </p>
            {generalWhatsapp ? (
              <a
                href={generalWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-ink px-5 py-2.5 text-sm font-bold text-white"
              >
                Consultar por WhatsApp
                <ArrowUpRightIcon className="h-4 w-4" />
              </a>
            ) : null}
          </div>
        ) : (
          <div className="mt-6 space-y-7">
            {categoryGroups.map((group) => {
              const CategoryIcon = group.theme.icon;
              return (
                <section key={group.key} aria-labelledby={`category-${group.key}`}>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-brand-ink/10 pb-2.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${group.theme.tone}`}
                      >
                        <CategoryIcon className="h-4 w-4" />
                      </span>
                      <div>
                        <h3
                          id={`category-${group.key}`}
                          className="text-base font-black tracking-[-0.01em] text-brand-ink"
                        >
                          {group.name}
                        </h3>
                        <p className="text-[11px] leading-4 text-brand-ink/50">
                          {group.description || group.theme.description}
                        </p>
                      </div>
                    </div>
                    {group.from > 0 ? (
                      <span className="text-xs font-extrabold text-brand-ink/50">
                        Desde {formatCurrency(group.from)} / mes
                      </span>
                    ) : null}
                  </div>

                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {group.plans.map((plan) => (
                      <PlanCard
                        key={plan.id || plan.slug}
                        plan={plan}
                        comingSoon={comingSoon}
                        site={site}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </section>

      <section className="border-y border-brand-ink/5 bg-white/65 py-8 md:py-10">
        <div className="container-page grid gap-7 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-orange">
              Cómo funciona
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-[-0.02em] text-brand-ink md:text-3xl">
              Simple, semanal y directo a tu puerta
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {STEPS.map((item) => (
                <div key={item.step}>
                  <p className="text-[10px] font-extrabold tracking-[0.12em] text-brand-orange">
                    {item.step}
                  </p>
                  <h3 className="mt-1 text-sm font-black leading-5 text-brand-ink">{item.title}</h3>
                  <p className="mt-0.5 text-xs leading-5 text-brand-ink/55">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-brand-ink/10 bg-white p-5 shadow-soft">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-mint text-brand-teal">
                <TruckIcon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-orange">
                  Entrega y envío
                </p>
                <h2 className="text-lg font-black leading-tight text-brand-ink">
                  Llega cuando te queda cómodo
                </h2>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <div className="flex items-baseline justify-between gap-4 border-b border-brand-ink/5 pb-2">
                <span className="shrink-0 font-bold uppercase tracking-[0.1em] text-brand-ink/40">
                  Días
                </span>
                <span className="text-right font-bold text-brand-ink/70">{deliveryDays}</span>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-brand-ink/5 pb-2">
                <span className="shrink-0 font-bold uppercase tracking-[0.1em] text-brand-ink/40">
                  Horarios
                </span>
                <span className="text-right font-bold text-brand-ink/70">
                  {joinList(settings.deliveryWindows, '10:00 a 19:00')}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-brand-ink/5 pb-2">
                <span className="shrink-0 font-bold uppercase tracking-[0.1em] text-brand-ink/40">
                  Zonas
                </span>
                <span className="text-right font-bold text-brand-ink/70">
                  {joinList(settings.deliveryZones, 'Caballito, CABA y GBA')}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <span className="shrink-0 font-bold uppercase tracking-[0.1em] text-brand-ink/40">
                  Envío
                </span>
                <span className="text-right font-bold text-brand-ink/70">
                  Gratis desde ${formatNumber(freeShippingMin)}/mes · Si no, $
                  {formatNumber(shippingFee)} por zona
                </span>
              </div>
            </div>

            <p className="mt-4 rounded-xl bg-brand-cream px-3 py-2 text-[11px] leading-4 text-brand-ink/50">
              Podés pausar, saltear o cambiar el día hasta{' '}
              {cutoffHours > 0 ? `${cutoffHours} horas` : '48 horas'} antes del armado.
            </p>
          </div>
        </div>
      </section>

      <section id="faq" className="container-page scroll-mt-24 py-8 md:py-10">
        <div className="grid gap-6 lg:grid-cols-[0.72fr_1.28fr] lg:items-start lg:gap-10">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-orange">
              Preguntas frecuentes
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-[-0.02em] text-brand-ink md:text-3xl">
              Lo que querés saber antes de sumarte
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-brand-ink/55">
              Si te queda alguna duda, escribinos y te respondemos.
            </p>
            {generalWhatsapp ? (
              <a
                href={generalWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-ink px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-brand-orange"
              >
                Hablar por WhatsApp
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </a>
            ) : null}
          </div>

          <div className="space-y-2">
            {FAQS.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-xl border border-brand-ink/10 bg-white px-4 py-3 shadow-soft"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[13px] font-black leading-5 text-brand-ink [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-cream text-sm font-black text-brand-orange transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2 border-t border-brand-ink/5 pt-2 text-xs leading-5 text-brand-ink/55">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page pb-8 md:pb-10">
        <div className="flex flex-col gap-4 rounded-[1.75rem] bg-brand-orange p-5 text-white shadow-soft sm:p-6 md:flex-row md:items-center md:justify-between md:p-7">
          <div className="max-w-2xl">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/80">
              {comingSoon ? settings.comingSoonBadge || 'Próximamente' : 'Empezá hoy'}
            </p>
            <h2 className="mt-1 text-2xl font-black leading-tight text-white md:text-3xl">
              {comingSoon
                ? 'Muy pronto vas a poder sumarte.'
                : 'Que tu próximo BOX llegue solo'}
            </h2>
            <p className="mt-1.5 text-sm leading-5 text-white/90">
              {comingSoon
                ? settings.comingSoonText ||
                  'Dejanos tus datos y te avisamos cuando el club esté disponible.'
                : 'Escribinos, contanos qué come tu gato y armamos su BOX semanal juntos.'}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {comingSoon ? (
              comingSoonWhatsapp ? (
                <a
                  href={comingSoonWhatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-brand-ink px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-brand-ink/90"
                >
                  Quiero que me avisen
                  <ArrowUpRightIcon className="h-4 w-4" />
                </a>
              ) : (
                <Link
                  href="/contacto"
                  className="inline-flex items-center gap-2 rounded-full bg-brand-ink px-5 py-2.5 text-sm font-extrabold text-white"
                >
                  Quiero que me avisen
                </Link>
              )
            ) : generalWhatsapp ? (
              <a
                href={generalWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-brand-ink px-5 py-2.5 text-sm font-extrabold text-white"
              >
                Hablar por WhatsApp
                <ArrowUpRightIcon className="h-4 w-4" />
              </a>
            ) : (
              <Link
                href="/contacto"
                className="inline-flex items-center gap-2 rounded-full bg-brand-ink px-5 py-2.5 text-sm font-extrabold text-white"
              >
                Contactanos
              </Link>
            )}
            <Link
              href="/productos"
              className="inline-flex items-center rounded-full border border-white/40 bg-white/15 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-white hover:text-brand-orange"
            >
              Ver productos
            </Link>
          </div>
        </div>

        <div className="mt-4 flex flex-col items-center justify-between gap-2 text-center text-xs text-brand-ink/40 sm:flex-row sm:text-left">
          <p>
            {business.name || 'Poroto Petshop'} · {business.city || 'Buenos Aires'}
          </p>
          <Link href="/terminos-y-condiciones" className="font-semibold hover:text-brand-orange">
            Términos y condiciones
          </Link>
        </div>
      </section>
    </div>
  );
}
