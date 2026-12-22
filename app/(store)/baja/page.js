import UnsubscribeForm from '@/components/store/unsubscribe-form';

export const metadata = {
  title: 'Darte de baja de promociones',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function UnsubscribePage({ searchParams }) {
  const params = (await searchParams) || {};
  const email = typeof params.email === 'string' ? params.email.trim().toLowerCase() : '';
  const token = typeof params.token === 'string' ? params.token.trim() : '';

  return (
    <section className="bg-brand-cream">
      <div className="container-page py-14 md:py-20">
        <div className="mx-auto max-w-xl rounded-[2rem] border border-white/80 bg-white/90 p-6 shadow-lift sm:p-10">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-orange-ink">
            Emails de Poroto Petshop
          </p>
          <h1 className="mt-2 text-3xl font-black leading-tight text-brand-ink">
            Darte de baja de promociones
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            Confirmá la baja para dejar de recibir promociones, ofertas y flyers por email.
          </p>
          <div className="mt-6">
            <UnsubscribeForm email={email} token={token} />
          </div>
        </div>
      </div>
    </section>
  );
}
