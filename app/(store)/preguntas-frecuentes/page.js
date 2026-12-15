import JsonLd from '@/components/seo/json-ld';
import { getStoreFaqs } from '@/lib/storefront';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildMetadata,
  buildWebPageJsonLd,
  uniqueKeywords,
} from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Preguntas frecuentes: compras, envíos y mascotas',
  description:
    'Respuestas frecuentes sobre compras, envíos, pagos, retiro en local y productos para perros y gatos en Poroto Petshop, petshop en Caballito, CABA.',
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

export default async function FaqsPage() {
  const data = await getStoreFaqs();
  const groups = data?.groups || [];
  const faqJsonLd = buildFaqJsonLd(groups);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Inicio', url: '/' },
    { name: 'Preguntas frecuentes', url: '/preguntas-frecuentes' },
  ]);
  const pageJsonLd = buildWebPageJsonLd({
    name: 'Preguntas frecuentes',
    description:
      'Respuestas sobre compras, envíos, pagos y productos para perros y gatos en Poroto Petshop.',
    url: '/preguntas-frecuentes',
  });

  return (
    <div className="container-page py-10">
      <JsonLd data={faqJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={pageJsonLd} />
      <header className="mx-auto max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wide text-primary">Ayuda</p>
        <h1 className="mt-1 text-3xl font-extrabold">Preguntas frecuentes</h1>
        <p className="mt-2 text-sm leading-6 text-muted">Si no encontrás tu respuesta, escribinos desde la página de contacto.</p>
      </header>

      <div className="mx-auto mt-8 max-w-3xl space-y-8">
        {!groups?.length ? <p className="surface-card p-6 text-sm text-muted">Todavía no hay preguntas publicadas.</p> : null}
        {groups?.map((group) => (
          <section key={group.category}>
            <h2 className="text-xl font-extrabold">{group.category}</h2>
            <div className="mt-3 space-y-2">
              {group.items.map((faq) => (
                <details key={faq.id} className="surface-card p-4">
                  <summary className="cursor-pointer font-bold">{faq.question}</summary>
                  <p className="mt-2 text-sm leading-6 text-muted">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
