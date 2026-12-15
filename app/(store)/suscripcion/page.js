import Image from 'next/image';
import Link from 'next/link';
import JsonLd from '@/components/seo/json-ld';
import SubscriptionFactsCarousel from '@/components/store/subscription-facts-carousel';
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
      'La suscripción mensual te llega una vez por semana: recibís un BOX SEMANAL por semana, es decir, 4 entregas al mes. El precio del plan es mensual y las cantidades de cada plan están indicadas por semana.',
  },
  {
    question: '¿Qué viene en mi BOX SEMANAL?',
    answer:
      'Cada plan indica sus cantidades por semana. Por ejemplo, Piedras Premium incluye 3 kg de piedras sanitarias por semana (12 kg al mes), 1 kg de maderitas por semana y 1 juguete por semana. En los combos con comida, la comida también se indica por semana.',
  },
  {
    question: '¿Cada cuánto me llega?',
    answer:
      'En los planes fijos, todas las semanas: elegís lunes o viernes y recibís 4 boxes al mes. Si armás tu BOX a medida, elegís la frecuencia: cada 1, 2, 4, 6 u 8 semanas.',
  },
  {
    question: '¿Cómo pago?',
    answer:
      'El precio publicado es mensual y se reparte entre las entregas: 4 BOX semanales en los planes fijos, o la frecuencia que elijas en el BOX a medida. Coordinamos el medio de pago por WhatsApp y el precio se calcula con la lista vigente ese día.',
  },
  {
    question: '¿Puedo pausar o cancelar cuando quiera?',
    answer:
      'Sí. Podés pausar, saltear una entrega, cambiar el día o cancelar sin penalidad hasta 48 horas antes del armado de cada entrega.',
  },
  {
    question: '¿Cómo funciona el 25% OFF?',
    answer:
      'El 25% se aplica en cada entrega de tu BOX a medida, con la frecuencia que elijas. Los planes fijos ya tienen su precio final y no acumulan otro descuento.',
  },
  {
    question: '¿Cuánto sale el envío?',
    answer:
      'Es gratis en planes de $30.000 por mes o más. En el resto sale $1.500 por zona.',
  },
  {
    question: '¿Reemplaza al veterinario?',
    answer:
      'No. Reponemos los productos que ya usa tu gato; no hacemos diagnósticos ni indicaciones clínicas.',
  },
];

const FAQ_IMAGE = {
  url: 'https://res.cloudinary.com/rgdqfigi/image/upload/v1797274571/poroto-petshop/subscriptions/file_xkqy5e.jpg',
  alt: 'Gato atigrado sentado en una escalera clara',
};

const PLAN_PALETTES = [
  {
    icon: 'bg-brand-sun text-brand-ink',
    price: 'bg-brand-cream',
    bullet: 'text-brand-orange',
  },
  {
    icon: 'bg-brand-mint text-brand-teal',
    price: 'bg-brand-mint/60',
    bullet: 'text-brand-teal',
  },
  {
    icon: 'bg-brand-lilac text-brand-purple',
    price: 'bg-brand-lilac/60',
    bullet: 'text-brand-purple',
  },
  {
    icon: 'bg-brand-rose text-brand-coral',
    price: 'bg-brand-rose/60',
    bullet: 'text-brand-coral',
  },
  {
    icon: 'bg-brand-cream text-brand-clay',
    price: 'bg-brand-cream',
    bullet: 'text-brand-clay',
  },
];

const CATEGORY_THEMES = {
  piedras: {
    icon: SparklesIcon,
    paletteIndex: 1,
    description: 'Piedritas y maderitas en tu BOX SEMANAL, sin salir de casa.',
    tone: 'border-brand-teal/15 bg-brand-mint/55',
    iconTone: 'bg-brand-teal text-white',
    chip: 'bg-white/85 text-brand-teal',
  },
  'piedras-comida': {
    icon: BagIcon,
    paletteIndex: 0,
    description:
      'Comida y piedritas en tu BOX SEMANAL, con envío gratis. El precio depende de la comida que elijas.',
    tone: 'border-brand-orange/20 bg-brand-sun/45',
    iconTone: 'bg-brand-orange text-white',
    chip: 'bg-white/85 text-brand-orange',
  },
  'completo-accesorios': {
    icon: HomeIcon,
    paletteIndex: 2,
    description:
      'Comida, piedras, accesorios y litera en tu BOX SEMANAL para que no tengas que pensar en nada.',
    tone: 'border-brand-purple/15 bg-brand-lilac/55',
    iconTone: 'bg-brand-purple text-white',
    chip: 'bg-white/85 text-brand-purple',
  },
  otros: {
    icon: PawIcon,
    paletteIndex: 4,
    description: 'Opciones adicionales del programa de suscripciones.',
    tone: 'border-brand-ink/10 bg-brand-cream',
    iconTone: 'bg-brand-ink text-white',
    chip: 'bg-white/85 text-brand-ink',
  },
};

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
      strokeWidth="2"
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

function CheckIcon({ className = 'h-4 w-4' }) {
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

function TruckIcon({ className = 'h-5 w-5' }) {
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

function ClockIcon({ className = 'h-5 w-5' }) {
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
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function LocationIcon({ className = 'h-5 w-5' }) {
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
      <path d="M12 21s-6-5.2-6-10a6 6 0 0 1 12 0c0 4.8-6 10-6 10Z" />
      <circle cx="12" cy="11" r="2.2" />
    </svg>
  );
}

function RefreshIcon({ className = 'h-5 w-5' }) {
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
      <path d="M20 11a8 8 0 0 0-14.9-4M4 5v5h5" />
      <path d="M4 13a8 8 0 0 0 14.9 4M20 19v-5h-5" />
    </svg>
  );
}

function PlanIcon({ plan, className = 'h-5 w-5' }) {
  const slug = String(plan.category?.slug || plan.slug || '');
  if (slug.includes('piedras-comida')) return <BagIcon className={className} />;
  if (slug.includes('piedras')) return <SparklesIcon className={className} />;
  if (slug.includes('completo')) return <HomeIcon className={className} />;
  if (plan.type === 'multi_mascota') return <HomeIcon className={className} />;
  if (plan.type === 'completo_gato' || plan.type === 'completo_perro') {
    return <PawIcon className={className} />;
  }
  return <BagIcon className={className} />;
}

function PlanCard({ plan, index, comingSoon, site, tone }) {
  const palette = tone || PLAN_PALETTES[index % PLAN_PALETTES.length];
  const items = planItems(plan);
  const discount = Number(plan.discountPercent) || 0;
  const badge = planBadge(plan);
  const planWhatsapp = whatsappLink(
    site.whatsapp,
    comingSoon
      ? `Hola, quiero que me avisen cuando esté disponible el plan ${plan.name} del club de suscripciones.`
      : `Hola, quiero suscribirme al plan ${plan.name}.`
  );

  return (
    <article
      className={`flex h-full flex-col overflow-hidden rounded-[1.7rem] border bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift ${
        plan.isFeatured ? 'border-brand-orange/35 ring-2 ring-brand-orange/10' : 'border-brand-ink/5'
      }`}
    >
      <div className="flex items-start justify-between gap-3 p-5 pb-0">
        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${palette.icon}`}>
          <PlanIcon plan={plan} className="h-5 w-5" />
        </span>
        <div className="flex max-w-[70%] flex-wrap justify-end gap-1.5">
          {badge ? (
            <span className="rounded-full bg-brand-ink px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wide text-white">
              {badge}
            </span>
          ) : null}
          {discount > 0 ? (
            <span className="rounded-full bg-brand-mint px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wide text-brand-teal">
              {discount}% OFF
            </span>
          ) : null}
          {comingSoon ? (
            <span className="rounded-full bg-brand-cream px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wide text-brand-ink/45">
              Próximamente
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 pt-4">
        <h3 className="text-xl font-black leading-6 text-brand-ink">{plan.name}</h3>
        <p className="mt-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-ink/40">
          {frequencyLabel(plan)}
        </p>
        <p className="mt-3 min-h-12 text-sm leading-6 text-brand-ink/60">
          {plan.description}
        </p>

        <div className={`mt-4 rounded-2xl px-4 py-3 ${palette.price}`}>
          <p className="text-2xl font-black leading-none text-brand-ink">{priceLabel(plan)}</p>
          <p className="mt-1 text-[11px] leading-4 text-brand-ink/50">
            {Number(plan.price) > 0 || plan.priceVariants?.length
              ? pricePeriodLabel(plan)
              : 'Te cotizamos según los productos que elijas'}
          </p>
        </div>

        {items.length ? (
          <ul className="mt-4 flex-1 space-y-1.5 text-xs leading-5 text-brand-ink/70">
            {items.map((item) => (
              <li key={item} className="flex gap-2">
                <CheckIcon className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${palette.bullet}`} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto pt-5">
          {comingSoon ? (
            planWhatsapp ? (
              <a
                href={planWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-ink px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-brand-orange"
              >
                Quiero que me avisen
                <ArrowUpRightIcon className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            ) : (
              <Link
                href="/contacto"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-ink px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-brand-orange"
              >
                Quiero que me avisen
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </Link>
            )
          ) : (
            <Link
              href={`/suscripcion/plan/${encodeURIComponent(plan.slug)}`}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-ink px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-brand-orange"
            >
              Quiero este plan
              <ArrowUpRightIcon className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

function CustomPlanBanner({ plan }) {
  const discount = Number(plan.discountPercent) || 25;

  return (
    <Link
      href="/suscripcion/personalizada"
      className="group relative mb-10 block overflow-hidden rounded-[2rem] bg-brand-orange p-6 text-white shadow-lift transition hover:-translate-y-0.5 sm:p-8"
    >
      <div
        className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-white/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-brand-sun/30 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-brand-orange">
              {discount}% OFF
            </span>
          </div>
          <h3 className="mt-3 text-2xl font-black leading-tight text-white sm:text-3xl">
            ¿Tu gato tiene gustos propios? Armale su BOX a medida.
          </h3>
          <p className="mt-2 text-sm leading-6 text-white/90">
            Elegí productos y cantidades para cada BOX, con {discount}% OFF en cada entrega. Vos
            elegís la frecuencia: cada 1, 2, 4, 6 u 8 semanas.
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-white px-5 py-3 text-sm font-extrabold text-brand-orange transition group-hover:bg-brand-cream md:self-auto">
          Armar su BOX a medida
          <ArrowUpRightIcon className="h-4 w-4" />
        </span>
      </div>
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

  return (
    <>
      <div className="bg-brand-cream">
        <JsonLd data={faqJsonLd} />

      <section className="bg-brand-cream">
        <div className="container-page">
          <div className="grid gap-8 pb-10 pt-7 sm:pb-14 sm:pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:py-20">
            <div className="min-w-0 motion-safe:animate-fade-up">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.24em] text-brand-ink/55">
                CLUB SUSCRIPCIONES POROTO
              </p>
              <h1 className="mt-4 text-[2rem] font-black uppercase leading-[1.05] tracking-[-0.02em] text-brand-ink sm:text-[2.6rem] lg:text-[2.95rem] xl:text-[3.15rem]">
                CON TU SUSCRIPCIÓN <span className="text-brand-orange">TE OLVIDÁS</span> DE QUE TE
                FALTEN LAS PIEDRAS Y COMIDAS.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-brand-ink/65 sm:text-lg">
                Piedras sanitarias, comida para tu gato, accesorios y más en tu{' '}
                <strong className="font-extrabold text-brand-ink">BOX SEMANAL</strong>.
              </p>
              <p className="mt-4 inline-flex rounded-full bg-brand-orange px-4 py-2 text-xs font-extrabold leading-5 text-white sm:text-sm">
                Suscripción mensual = 1 BOX por semana (4 entregas al mes)
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
                <a
                  href="#planes"
                  className="group inline-flex items-center gap-3 rounded-full bg-brand-ink py-2 pl-6 pr-2 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-brand-ink/90"
                >
                  Elegir mi plan
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-sun text-brand-ink transition group-hover:bg-white">
                    <ArrowUpRightIcon className="h-4 w-4" />
                  </span>
                </a>
                <a
                  href="#como-funciona"
                  className="text-sm font-bold text-brand-ink underline decoration-brand-ink/20 underline-offset-4 transition hover:decoration-brand-orange"
                >
                  Cómo funciona
                </a>
              </div>
              <p className="mt-6 text-xs font-bold leading-5 text-brand-ink/55">
                Desde ${formatNumber(20000)} al mes · Cancela la suscripción cuando quieras sin
                costo adicional · Envío gratis desde ${formatNumber(freeShippingMin)}
              </p>
            </div>

            <div
              className="relative motion-safe:animate-fade-up"
              style={{ animationDelay: '120ms' }}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] bg-[#efe5d7] sm:rounded-[2.75rem]">
                {heroImage ? (
                  <Image
                    src={heroImage.url}
                    alt={heroImage.alt || 'Gato en el Club Poroto'}
                    fill
                    priority
                    sizes="(min-width: 1024px) 560px, 100vw"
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
        </div>
      </section>

      <section id="planes" className="container-page scroll-mt-24 py-12 md:py-16">
        {customPlan && !comingSoon ? <CustomPlanBanner plan={customPlan} /> : null}
        <header className="max-w-3xl">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-orange">
            {comingSoon ? 'Vista previa de planes' : 'Planes mensuales · BOX semanal'}
          </p>
          <h2 className="mt-2 text-3xl font-black tracking-[-0.02em] text-brand-ink md:text-4xl">
            Elegí cuánto querés mimarlo
          </h2>
          <p className="mt-3 text-sm leading-6 text-brand-ink/55">
            Precio mensual y 1 BOX por semana (4 entregas al mes). Las cantidades de cada plan están
            indicadas por semana.
          </p>
        </header>

        {!comingSoon ? (
          <div className="mt-6 flex flex-col gap-2 rounded-[1.6rem] bg-brand-orange p-5 text-white shadow-soft sm:p-6">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/80">
              Cómo funciona tu suscripción mensual
            </p>
            <p className="text-lg font-black leading-tight text-white sm:text-xl">
              Te llega 1 BOX por semana: 4 entregas al mes.
            </p>
            <p className="max-w-3xl text-xs leading-5 text-white/90 sm:text-sm">
              El precio es mensual y las cantidades de cada plan son por semana. En el BOX a medida
              vos elegís la frecuencia: todas las semanas o cada 1, 2, 4, 6 u 8 semanas.
            </p>
          </div>
        ) : null}

        {comingSoon ? (
          <div className="mt-6 flex flex-col gap-4 rounded-[1.6rem] border border-brand-sun/60 bg-brand-sun/25 p-5 sm:flex-row sm:items-center sm:justify-between">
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
          <div className="mt-8 rounded-[1.6rem] border border-brand-ink/5 bg-white p-8 text-center shadow-soft">
            <h3 className="text-xl font-black text-brand-ink">Estamos preparando los planes</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-brand-ink/55">
              Escribinos y te contamos las opciones disponibles para tu gato.
            </p>
            {generalWhatsapp ? (
              <a
                href={generalWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-ink px-5 py-3 text-sm font-bold text-white"
              >
                Consultar por WhatsApp
                <ArrowUpRightIcon className="h-4 w-4" />
              </a>
            ) : null}
          </div>
        ) : (
          <>
            <div className="mt-10 space-y-12">
              {categoryGroups.map((group) => {
                const CategoryIcon = group.theme.icon;
                return (
                  <section key={group.key} aria-labelledby={`category-${group.key}`}>
                    <div className={`rounded-[1.8rem] border p-5 sm:p-6 ${group.theme.tone}`}>
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-4">
                          <span
                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${group.theme.iconTone}`}
                          >
                            <CategoryIcon className="h-5 w-5" />
                          </span>
                          <div>
                            <h3
                              id={`category-${group.key}`}
                              className="text-2xl font-black tracking-[-0.01em] text-brand-ink"
                            >
                              {group.name}
                            </h3>
                            <p className="mt-1 max-w-2xl text-sm leading-6 text-brand-ink/60">
                              {group.description || group.theme.description}
                            </p>
                          </div>
                        </div>
                        {group.from > 0 ? (
                          <span
                            className={`inline-flex shrink-0 items-center gap-2 self-start rounded-full px-4 py-2 text-xs font-extrabold shadow-sm sm:self-auto ${group.theme.chip}`}
                          >
                            Desde {formatCurrency(group.from)} / mes
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                      {group.plans.map((plan) => (
                        <PlanCard
                          key={plan.id || plan.slug}
                          plan={plan}
                          index={0}
                          tone={PLAN_PALETTES[group.theme.paletteIndex]}
                          comingSoon={comingSoon}
                          site={site}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          </>
        )}
      </section>

      <section id="como-funciona" className="scroll-mt-24 border-y border-brand-ink/5 bg-white/65 py-12 md:py-16">
        <div className="container-page">
          <header className="max-w-2xl">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-orange">
              Cómo funciona
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-[-0.02em] text-brand-ink md:text-4xl">
              Cuatro pasos y te olvidás
            </h2>
          </header>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                step: '1',
                title: 'Elegí tu plan',
                text: 'Piedritas, combo con comida, BOX semanal o BOX a medida.',
                tone: 'bg-brand-sun text-brand-ink',
                icon: <BagIcon className="h-5 w-5" />,
              },
              {
                step: '2',
                title: 'Contanos de tu gato',
                text: 'Edad, peso, qué come y si tiene restricciones.',
                tone: 'bg-brand-mint text-brand-teal',
                icon: <PawIcon className="h-4 w-4" />,
              },
              {
                step: '3',
                title: 'Elegí cuándo',
                text: 'Día, horario y dirección. En planes fijos, 1 BOX por semana; en el BOX a medida, la frecuencia que elijas.',
                tone: 'bg-brand-lilac text-brand-purple',
                icon: <TruckIcon className="h-5 w-5" />,
              },
              {
                step: '4',
                title: 'Recibí y relajate',
                text: 'Pausá, salteá una entrega o cambiala cuando lo necesites.',
                tone: 'bg-brand-rose text-brand-coral',
                icon: <RefreshIcon className="h-5 w-5" />,
              },
            ].map((item) => (
              <article
                key={item.step}
                className="rounded-[1.6rem] border border-brand-ink/5 bg-white p-5 shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${item.tone}`}>
                    {item.icon}
                  </span>
                  <span className="text-3xl font-black leading-none text-brand-ink/10">
                    0{item.step}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-black leading-6 text-brand-ink">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-brand-ink/55">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-12 md:py-16">
        <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative overflow-hidden rounded-[1.9rem] bg-brand-orange p-6 text-white shadow-lift md:p-8">
            <div
              className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-white/20 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-brand-sun/30 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/80">
                Entrega semanal
              </p>
              <h2 className="mt-2 max-w-lg text-2xl font-black leading-tight text-white md:text-3xl">
                Vos elegís el día y nosotros nos encargamos del resto!
              </h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-white/90">
                Suscripción mensual: recibís 1 BOX por semana (4 entregas al mes). Si armás tu BOX a
                medida, elegís la frecuencia: cada 1, 2, 4, 6 u 8 semanas.
              </p>

              <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">
                Días de entrega disponibles
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(settings.deliveryDays?.length
                  ? settings.deliveryDays
                  : ['Lunes', 'Viernes']
                ).map((day) => (
                  <div key={day} className="rounded-2xl bg-white/15 px-3 py-3.5 text-center">
                    <p className="text-lg font-black leading-none text-white">{day}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-start gap-2 rounded-2xl border border-white/25 bg-white/15 p-3 text-xs leading-5 text-white/90">
                <RefreshIcon className="mt-0.5 h-4 w-4 shrink-0 text-white" />
                <span>
                  Podés pausar, saltear o cambiar el día hasta{' '}
                  {cutoffHours > 0 ? `${cutoffHours} horas` : '48 horas'} antes del armado.
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-[1.9rem] border border-brand-ink/5 bg-white p-6 shadow-soft md:p-8">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-orange">
              Detalles de entrega
            </p>
            <h2 className="mt-2 text-2xl font-black leading-tight text-brand-ink md:text-3xl">
              Llega cuando te queda cómodo
            </h2>

            <div className="mt-6 space-y-2.5">
              {[
                {
                  icon: <RefreshIcon className="h-4 w-4" />,
                  label: 'Frecuencia',
                  value:
                    '1 BOX por semana (4 entregas al mes). En el BOX a medida, la frecuencia que elijas.',
                  tone: 'bg-brand-sun text-brand-ink',
                },
                {
                  icon: <ClockIcon className="h-4 w-4" />,
                  label: 'Horarios',
                  value: joinList(settings.deliveryWindows, '10:00 a 19:00'),
                  tone: 'bg-brand-mint text-brand-teal',
                },
                {
                  icon: <LocationIcon className="h-4 w-4" />,
                  label: 'Zonas',
                  value: joinList(settings.deliveryZones, 'Caballito, CABA y GBA'),
                  tone: 'bg-brand-lilac text-brand-purple',
                },
                {
                  icon: <TruckIcon className="h-4 w-4" />,
                  label: 'Envío',
                  value: `Gratis desde $${formatNumber(freeShippingMin)} por mes · Si no, $${formatNumber(shippingFee)} por zona`,
                  tone: 'bg-brand-rose text-brand-coral',
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center gap-3 rounded-2xl border border-brand-ink/5 bg-brand-cream/45 px-3 py-2.5"
                >
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${row.tone}`}>
                    {row.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-brand-ink/40">
                      {row.label}
                    </p>
                    <p className="mt-0.5 text-xs font-bold leading-5 text-brand-ink/75">{row.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white/65 py-12 md:py-16">
        <div className="container-page grid gap-8 lg:grid-cols-2 lg:items-stretch lg:gap-10">
          <div className="relative min-h-[320px] overflow-hidden rounded-[2rem] bg-brand-cream sm:min-h-[440px]">
            <Image
              src={FAQ_IMAGE.url}
              alt={FAQ_IMAGE.alt}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>

          <div className="flex flex-col">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-orange">
                Preguntas frecuentes
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-[-0.02em] text-brand-ink md:text-4xl">
                Lo que querés saber antes de sumarte
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-6 text-brand-ink/55">
                Si te queda alguna duda, escribinos.
              </p>
              {generalWhatsapp ? (
                <a
                  href={generalWhatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-ink px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-brand-orange"
                >
                  Hablar por WhatsApp
                  <ArrowUpRightIcon className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </div>

            <div className="mt-7 space-y-2.5">
              {FAQS.map((faq) => (
                <details
                  key={faq.question}
                  className="group rounded-[1.2rem] border border-brand-ink/5 bg-white px-5 py-4 shadow-soft"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-black text-brand-ink [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-cream text-base font-black text-brand-orange transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 border-t border-brand-ink/5 pt-3 text-sm leading-6 text-brand-ink/55">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-12 md:py-16">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-orange p-7 shadow-lift md:p-10">
          <div
            className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-white/20 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-brand-sun/30 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/80">
                {comingSoon ? settings.comingSoonBadge || 'Próximamente' : 'Empezá hoy'}
              </p>
              <h2 className="mt-2 text-3xl font-black leading-tight text-white md:text-4xl">
                {comingSoon
                  ? 'Muy pronto vas a poder sumarte.'
                  : 'Que tu próximo BOX llegue solo'}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-white/90">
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
                    className="inline-flex items-center gap-2 rounded-full bg-brand-ink px-5 py-3 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-brand-ink/90"
                  >
                    Quiero que me avisen
                    <ArrowUpRightIcon className="h-4 w-4" />
                  </a>
                ) : (
                  <Link
                    href="/contacto"
                    className="inline-flex items-center gap-2 rounded-full bg-brand-ink px-5 py-3 text-sm font-extrabold text-white"
                  >
                    Quiero que me avisen
                  </Link>
                )
              ) : generalWhatsapp ? (
                <a
                  href={generalWhatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-brand-ink px-5 py-3 text-sm font-extrabold text-white"
                >
                  Hablar por WhatsApp
                  <ArrowUpRightIcon className="h-4 w-4" />
                </a>
              ) : (
                <Link
                  href="/contacto"
                  className="inline-flex items-center gap-2 rounded-full bg-brand-ink px-5 py-3 text-sm font-extrabold text-white"
                >
                  Contactanos
                </Link>
              )}
              <Link
                href="/productos"
                className="inline-flex items-center rounded-full border border-white/40 bg-white/15 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-white hover:text-brand-orange"
              >
                Ver productos
              </Link>
            </div>
          </div>
        </div>
        <div className="mt-5 flex flex-col items-center justify-between gap-2 text-center text-xs text-brand-ink/40 sm:flex-row sm:text-left">
          <p>
            {business.name || 'Poroto Petshop'} · {business.city || 'Buenos Aires'}
          </p>
          <Link href="/terminos-y-condiciones" className="font-semibold hover:text-brand-orange">
            Términos y condiciones
          </Link>
        </div>
      </section>
    </div>

      <SubscriptionFactsCarousel />
    </>
  );
}
