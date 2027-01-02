import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/seo/json-ld';
import { ViewItemTracker } from '@/components/analytics-events';
import ProductPurchase from '@/components/store/product-purchase';
import ProductCard from '@/components/store/product-card';
import ProductGallery from '@/components/store/product-gallery';
import PaymentTrustCard from '@/components/store/payment-trust-card';
import SubscriptionPromo from '@/components/store/subscription-promo';
import { getPublicSettings } from '@/lib/settings';
import { getStoreProduct } from '@/lib/storefront';
import { formatCurrency } from '@/lib/format';
import { getProductCardModel } from '@/lib/product-display';
import { toPurchaseProduct } from '@/lib/product-payload';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildMetadata,
  buildProductJsonLd,
  plainText,
  uniqueKeywords,
} from '@/lib/seo';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getStoreProduct(slug);
  if (!data) return { title: 'Producto no encontrado', robots: { index: false, follow: false } };
  const product = data.product;
  const seo = product.seo || {};
  const speciesKeyword =
    product.species === 'gato'
      ? 'gatos'
      : product.species === 'perro'
        ? 'perros'
        : 'mascotas';
  const description =
    seo.metaDescription ||
    product.shortDescription ||
    plainText(product.description, 160) ||
    `Comprá ${product.name} en Poroto Petshop, petshop en Caballito, CABA. Envíos a domicilio y retiro en el local.`;
  const images = (product.images || [])
    .map((image) => ({ url: image.url, alt: image.alt || product.name }))
    .slice(0, 4);
  return buildMetadata({
    title: seo.metaTitle || product.name,
    description,
    path: seo.canonical || `/producto/${product.slug}`,
    keywords: uniqueKeywords(
      product.name,
      product.brand?.name,
      product.category?.name,
      `${product.name} precio`,
      `comprar ${product.name.toLowerCase()}`,
      `alimento o producto para ${speciesKeyword}`,
      'petshop en Caballito',
      'tienda de mascotas CABA',
      'envío a domicilio CABA'
    ),
    images: images.length ? images : product.image?.url ? [product.image] : [],
    robots: seo.noindex ? { index: false, follow: false } : undefined,
  });
}

const SPECIES_LABELS = { perro: 'Perro', gato: 'Gato' };
const STAGE_LABELS = { cachorro: 'Cachorro', adulto: 'Adulto', senior: 'Senior' };
const SIZE_LABELS = { pequeno: 'Pequeño', mediano: 'Mediano', grande: 'Grande' };

function SparkIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="m12 2 2.4 6.8L21 11.5l-6.6 2.7L12 21l-2.4-6.8L3 11.5l6.6-2.7z" />
    </svg>
  );
}

function PawIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="7" cy="8" r="1.7" />
      <circle cx="12" cy="6.5" r="1.7" />
      <circle cx="17" cy="8" r="1.7" />
      <path d="M12 11c-3.2 0-6 2.5-6 5.2 0 1.6 1.4 2.4 2.9 2 1-.3 2-.9 3.1-.9s2.1.6 3.1.9c1.5.4 2.9-.4 2.9-2C18 13.5 15.2 11 12 11Z" />
    </svg>
  );
}

const ATTR_PALETTES = [
  'bg-brand-sun/70 text-brand-ink',
  'bg-brand-mint text-brand-teal-ink',
  'bg-brand-lilac text-brand-purple-ink',
  'bg-brand-rose text-brand-coral-ink',
];

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const [data, settings] = await Promise.all([getStoreProduct(slug), getPublicSettings()]);
  if (!data) notFound();

  const { product, related, variants, breadcrumbs } = data;
  const analyticsProduct = {
    id: product.id,
    sku: product.sku || '',
    slug: product.slug,
    name: product.name,
    type: product.type,
    price: product.price,
    effectivePrice: product.effectivePrice,
    pricePerKg: product.pricePerKg,
    brand: product.brand?.name || '',
    category: product.category?.name || '',
  };
  const productCardModel = getProductCardModel(settings?.theme?.productDisplay);
  const site = settings?.site || {};
  const shipping = site.shipping || {};
  const payments = site.payments || {};
  const productJsonLd = buildProductJsonLd(product, settings);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Inicio', url: '/' },
    { name: 'Productos', url: '/productos' },
    ...(breadcrumbs || []).map((crumb) => ({
      name: crumb.name,
      url: `/${crumb.slug}`,
    })),
    { name: product.name, url: `/producto/${product.slug}` },
  ]);
  const productFaqJsonLd = product.faqs?.length
    ? buildFaqJsonLd([{ items: product.faqs }])
    : null;

  const attributes = [];
  if (product.species && product.species !== 'otros') {
    attributes.push(SPECIES_LABELS[product.species] || product.species);
  }
  if (product.stage && product.stage !== 'todas') {
    attributes.push(STAGE_LABELS[product.stage] || product.stage);
  }
  if (product.breedSize) attributes.push(SIZE_LABELS[product.breedSize] || product.breedSize);
  if (product.type === 'bulk') attributes.push('Fraccionado');
  if (product.type !== 'bulk' && product.saleByKg && Number(product.pricePerKg) > 0) {
    attributes.push('Venta por kg');
  }
  if (product.hasOptions && product.type !== 'bulk') {
    attributes.push(`${product.options.length} presentaciones`);
  } else if (Number(product.weightKg) > 0) {
    attributes.push(
      `${Number(product.weightKg).toLocaleString('es-AR', { maximumFractionDigits: 2 })} kg`
    );
  }

  return (
    <div className="home-canvas">
      <ViewItemTracker product={analyticsProduct} />
      <div className="container-page py-5 md:py-8">
        <JsonLd data={productJsonLd} />
        <JsonLd data={breadcrumbJsonLd} />
        {productFaqJsonLd ? <JsonLd data={productFaqJsonLd} /> : null}

        <nav
          className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-brand-ink/5 bg-white/75 px-4 py-2 text-[11px] font-semibold text-muted shadow-sm backdrop-blur"
          aria-label="Miga de pan"
        >
          <Link href="/" className="transition hover:text-brand-orange-ink">
            Inicio
          </Link>
          <span className="text-brand-ink/25">/</span>
          <Link href="/productos" className="transition hover:text-brand-orange-ink">
            Productos
          </Link>
          {breadcrumbs?.map((crumb) => (
            <span key={crumb.slug} className="flex items-center gap-2">
              <span className="text-brand-ink/25">/</span>
              <Link href={`/${crumb.slug}`} className="transition hover:text-brand-orange-ink">
                {crumb.name}
              </Link>
            </span>
          ))}
          <span className="text-brand-ink/25">/</span>
          <span className="line-clamp-1 max-w-[180px] text-brand-ink sm:max-w-none">
            {product.name}
          </span>
        </nav>

        <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)] xl:gap-9">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-gradient-to-br from-white via-brand-cream to-brand-rose/40 p-2.5 shadow-soft sm:p-4">
              <span
                className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand-sun/40 blur-2xl"
                aria-hidden="true"
              />
              <ProductGallery
                images={product.images?.length ? product.images : product.image ? [product.image] : []}
                name={product.name}
              />
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {[
                { label: 'Envío coordinado', emoji: '🚚', className: 'bg-brand-mint text-brand-teal-ink' },
                { label: 'Retiro sin costo', emoji: '🏪', className: 'bg-brand-sun/70 text-brand-ink' },
                { label: 'Compra segura', emoji: '🔒', className: 'bg-brand-lilac text-brand-purple-ink' },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`flex flex-col items-center gap-1 rounded-2xl px-2 py-3 text-center text-[10px] font-extrabold leading-4 ${item.className}`}
                >
                  <span className="text-base" aria-hidden="true">
                    {item.emoji}
                  </span>
                  {item.label}
                </div>
              ))}
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {product.brand?.name ? (
                <Link
                  href={`/marca/${product.brand.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-orange/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.12em] text-brand-orange-ink transition hover:bg-brand-orange/20"
                >
                  <SparkIcon className="h-3 w-3" />
                  {product.brand.name}
                </Link>
              ) : null}
              {product.category?.name ? (
                <span className="inline-flex rounded-full bg-white px-3 py-1 text-[11px] font-bold text-brand-ink/70 shadow-sm">
                  {product.category.name}
                </span>
              ) : null}
            </div>

            <h1 className="mt-3 break-words text-2xl font-black leading-tight text-balance text-brand-ink sm:text-3xl xl:text-4xl">
              {product.name}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{product.shortDescription}</p>

            {attributes.length ? (
              <div className="mt-4 flex flex-wrap gap-1.5 text-xs">
                {attributes.map((attribute, index) => (
                  <span
                    key={attribute}
                    className={`rounded-full px-3 py-1 font-bold ${
                      ATTR_PALETTES[index % ATTR_PALETTES.length]
                    }`}
                  >
                    {attribute}
                  </span>
                ))}
              </div>
            ) : null}

            <div className="mt-5">
              <ProductPurchase
                product={toPurchaseProduct(product)}
                bulkConfig={site.bulk || {}}
                settings={site}
              />
            </div>

            {variants?.length ? (
              <div className="mt-4 rounded-[1.4rem] border border-white/80 bg-white/70 p-4 shadow-soft">
                <p className="flex items-center gap-2 text-sm font-black text-brand-ink">
                  <PawIcon className="h-4 w-4 text-brand-orange-ink" />
                  Otras presentaciones
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {variants.map((variant, index) => (
                    <Link
                      key={variant.id}
                      href={`/producto/${variant.slug}`}
                      className={`rounded-full px-3.5 py-2 text-xs font-extrabold transition hover:-translate-y-0.5 ${
                        ATTR_PALETTES[index % ATTR_PALETTES.length]
                      }`}
                    >
                      {variant.name} · {formatCurrency(variant.effectivePrice)}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-8">
          <SubscriptionPromo context="product" />
        </div>

        <div className="mt-8 space-y-4">
          <div className="overflow-hidden rounded-[2rem] border border-white/80 bg-white p-5 shadow-soft sm:p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-sun/80 text-brand-ink">
                <PawIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-orange-ink">
                  Todo lo que necesitás saber
                </p>
                <h2 className="text-xl font-black text-brand-ink">Descripción</h2>
              </div>
            </div>
            <div
              className="prose prose-sm mt-4 max-w-4xl text-sm leading-7 text-muted"
              dangerouslySetInnerHTML={{ __html: product.description }}
            />

            {product.faqs?.length ? (
              <div className="mt-8 border-t border-brand-ink/5 pt-6">
                <h2 className="text-lg font-black text-brand-ink">Preguntas sobre este producto</h2>
                <div className="mt-3 space-y-2">
                  {product.faqs.map((faq, index) => (
                    <details
                      key={index}
                      className="group rounded-[1.15rem] border border-brand-ink/5 bg-brand-cream/60 p-4"
                    >
                      <summary className="cursor-pointer list-none font-bold text-brand-ink [&::-webkit-details-marker]:hidden">
                        <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-[10px] font-black text-brand-orange-ink">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        {faq.question}
                      </summary>
                      <p className="mt-2 pl-8 text-sm leading-6 text-muted">{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div>
            <PaymentTrustCard
              payments={payments}
              pickupEnabled={shipping.pickupEnabled !== false}
            />
          </div>
        </div>

        {related?.length ? (
          <section className="mt-10">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-purple-ink">
                  Combinan bien
                </p>
                <h2 className="mt-2 text-2xl font-black text-balance text-brand-ink md:text-3xl">
                  También te puede interesar
                </h2>
              </div>
              <Link
                href="/productos"
                className="inline-flex w-fit items-center rounded-full border border-brand-ink/10 bg-white px-4 py-2 text-xs font-extrabold text-brand-ink shadow-sm transition hover:border-brand-purple hover:text-brand-purple-ink"
              >
                Ver catálogo
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {related.slice(0, 4).map((item) => (
                <ProductCard key={item.id} product={item} model={productCardModel} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
