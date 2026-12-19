import TrackingLookupForm from './tracking-lookup-form';

const CLAIMS = ['Estado en vivo', 'Pago y entrega', 'Historial con fechas'];

export default function OrderTrackingCta() {
  return (
    <section className="container-page py-8 md:py-10" aria-labelledby="tracking-home-title">
      <div className="relative overflow-hidden rounded-[2rem] bg-brand-ink text-white shadow-lift">
        <span
          className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-brand-sun/25 blur-3xl"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-brand-teal/25 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative grid gap-6 p-6 md:grid-cols-[1.05fr_0.95fr] md:items-center md:p-9">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand-sun">
              Seguimiento en tiempo real
            </p>
            <h2
              id="tracking-home-title"
              className="mt-2 text-2xl font-black leading-tight text-balance md:text-3xl"
            >
              ¿Ya hiciste tu pedido? Seguilo acá
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-white/75">
              Sin registro: ingresá tu número de pedido y el email, teléfono o DNI con el que
              compraste para ver el estado actualizado al instante, el historial, el pago y la
              entrega.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2 text-[11px] font-extrabold">
              {CLAIMS.map((claim) => (
                <li
                  key={claim}
                  className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-white/90"
                >
                  {claim}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-5 text-white/55">
              También podés consultarlo desde el link que te llega por email o WhatsApp.
            </p>
          </div>

          <div className="rounded-[1.5rem] bg-white p-4 text-brand-ink shadow-soft sm:p-5">
            <p className="text-sm font-black">Consultá tu pedido</p>
            <p className="mt-1 text-xs text-muted">
              Completá los dos datos y seguilo en tiempo real.
            </p>
            <TrackingLookupForm variant="home" className="mt-4" />
          </div>
        </div>
      </div>
    </section>
  );
}
