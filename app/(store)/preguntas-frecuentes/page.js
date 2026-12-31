import JsonLd from '@/components/seo/json-ld';
import FaqHub from '@/components/store/faq-hub';
import { getPublicSettings } from '@/lib/settings';
import { getStoreFaqs } from '@/lib/storefront';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildMetadata,
  buildWebPageJsonLd,
  uniqueKeywords,
} from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Preguntas frecuentes: compras y envíos',
  description:
    'Respuestas sobre compras, envíos, pagos y retiro en Caballito, y productos para perros y gatos. ¿No encontrás tu respuesta? Consultá a Porotito.',
  path: '/preguntas-frecuentes',
  keywords: uniqueKeywords(
    'preguntas frecuentes petshop',
    'cómo comprar alimento para mascotas',
    'envíos de productos para mascotas',
    'medios de pago petshop',
    'comprar alimento por kilo',
    'petshop en Caballito',
    'Poroto Petshop'
  ),
});

function whatsappLink(whatsapp) {
  if (!whatsapp?.enabled || !whatsapp?.number) return null;
  const number = String(whatsapp.number).replace(/\D/g, '');
  const message = encodeURIComponent(whatsapp.message || 'Hola, quiero hacer una consulta.');
  return `https://wa.me/${number}?text=${message}`;
}

export default async function FaqsPage() {
  const [data, settings] = await Promise.all([getStoreFaqs(), getPublicSettings()]);
  const groups = data?.groups || [];
  const faqJsonLd = buildFaqJsonLd(groups);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Inicio', url: '/' },
    { name: 'Preguntas frecuentes', url: '/preguntas-frecuentes' },
  ]);
  const pageJsonLd = buildWebPageJsonLd({
    name: 'Preguntas frecuentes',
    description:
      'Respuestas sobre compras, envíos, pagos y productos para perros y gatos en Poroto Petshop, con asistente virtual para consultas.',
    url: '/preguntas-frecuentes',
  });
  const waUrl = whatsappLink(settings?.site?.whatsapp);

  return (
    <>
      <JsonLd data={faqJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={pageJsonLd} />
      <FaqHub groups={groups} whatsappUrl={waUrl} />
    </>
  );
}
