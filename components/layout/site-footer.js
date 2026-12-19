import Link from 'next/link';
import ShareLinks from '@/components/store/share-links';
import SubscriptionPromo from '@/components/store/subscription-promo';
import { optimizedImageUrl } from '@/lib/images';
import { SITE_URL } from '@/lib/seo';
import { getPublicNavigation, getPublicSettings } from '@/lib/settings';
import HideOnSubscriptionRoutes from './hide-on-subscription-routes';

function sortItems(items = []) {
  return [...items]
    .filter((item) => item.isActive !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));
}

export default async function SiteFooter() {
  const [settings, navigation] = await Promise.all([
    getPublicSettings(),
    getPublicNavigation(),
  ]);

  const site = settings?.site;
  const business = site?.business || {};
  const logo = settings?.theme?.logoLight;
  const logoHeight = Math.min(Math.max(Number(settings?.theme?.logoHeight) || 48, 24), 72);
  const footerMenu = navigation?.menus?.find((menu) => menu.location === 'footer');
  const items = sortItems(footerMenu?.items);
  const socials = business.socials || {};
  const hours = business.hours || [];
  const year = new Date().getFullYear();

  const socialLinks = [
    ['Instagram', socials.instagram],
    ['Facebook', socials.facebook],
    ['TikTok', socials.tiktok],
    ['YouTube', socials.youtube],
  ].filter(([, url]) => Boolean(url));

  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <HideOnSubscriptionRoutes>
        <div className="container-page pt-10">
          <SubscriptionPromo context="footer" variant="band" />
        </div>
      </HideOnSubscriptionRoutes>

      <div className="container-page grid gap-10 py-12 md:grid-cols-3">
        <div>
          <Link href="/" className="inline-flex items-center" aria-label="Ir al inicio">
            <span className="sr-only">Poroto Petshop - Inicio</span>
            {logo?.url ? (
              <img
                src={optimizedImageUrl(logo.url, 360)}
                alt={logo.alt || business.name || 'Logo'}
                className="w-auto max-w-[240px] object-contain"
                style={{ height: `${logoHeight}px` }}
                loading="lazy"
              />
            ) : (
              <span className="text-lg font-extrabold text-primary-ink">{business.name || 'Petshop'}</span>
            )}
          </Link>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
            {site?.seo?.defaultDescription || 'Alimento balanceado y accesorios para tu mascota.'}
          </p>

          <div className="mt-4 space-y-1 text-sm text-muted">
            {business.address ? (
              <p>
                {business.address}
                {business.city ? `, ${business.city}` : ''}
                {business.province ? `, ${business.province}` : ''}
              </p>
            ) : null}
            {business.phone ? <p>Tel: {business.phone}</p> : null}
            {business.email ? <p>{business.email}</p> : null}
          </div>
        </div>

        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-text">Institucional</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href="/seguimiento" className="font-semibold text-primary-ink transition hover:underline">
                Seguí tu pedido
              </Link>
            </li>
            <li>
              <Link href="/suscripcion" className="text-muted transition hover:text-primary-ink">
                Suscripción al Club Poroto
              </Link>
            </li>
            <li>
              <Link href="/suscripcion/personalizada" className="text-muted transition hover:text-primary-ink">
                BOX a medida
              </Link>
            </li>
            {items.map((item) => (
              <li key={item._id || item.url || item.label}>
                <Link href={item.url || '/'} className="text-muted transition hover:text-primary-ink">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-text">Horarios</p>
          <ul className="mt-4 space-y-2 text-sm text-muted">
            {hours.length > 0 ? (
              hours.map((entry) => (
                <li key={entry.day}>
                  <span className="font-semibold text-text">{entry.day}:</span>{' '}
                  {entry.closed ? 'Cerrado' : `${entry.open} a ${entry.close}`}
                </li>
              ))
            ) : (
              <li>Consultá nuestros horarios por WhatsApp.</li>
            )}
          </ul>

          {socialLinks.length > 0 ? (
            <div className="mt-5 flex flex-wrap gap-3">
              {socialLinks.map(([label, url]) => (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-primary-ink underline-offset-4 hover:underline"
                >
                  {label}
                </a>
              ))}
            </div>
          ) : null}

          <ShareLinks
            siteUrl={SITE_URL}
            title={site?.seo?.defaultTitle || business.name || 'Poroto Petshop'}
          />
        </div>
      </div>

      <div className="border-t border-border">
        <div className="container-page flex flex-col gap-2 py-4 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {business.name || 'Petshop'}. Todos los derechos reservados.
          </p>
          {business.cuit ? <p>CUIT: {business.cuit}</p> : null}
        </div>
      </div>
    </footer>
  );
}
