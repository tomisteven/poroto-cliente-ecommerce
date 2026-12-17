import Link from 'next/link';

function Icon({ children, className = 'h-4 w-4' }) {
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
      {children}
    </svg>
  );
}

function ShieldIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12 3 4.5 6v5.5c0 4.8 3.1 8.1 7.5 9.5 4.4-1.4 7.5-4.7 7.5-9.5V6z" />
      <path d="m9 12 2 2 4-4" />
    </Icon>
  );
}

function CardIcon(props) {
  return (
    <Icon {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 10h18" />
      <path d="M7 15h3" />
    </Icon>
  );
}

function BankIcon(props) {
  return (
    <Icon {...props}>
      <path d="m3 9 9-5 9 5" />
      <path d="M5 10v8M9 10v8M15 10v8M19 10v8" />
      <path d="M3 20h18" />
    </Icon>
  );
}

function CashIcon(props) {
  return (
    <Icon {...props}>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M6 9h.01M18 15h.01" />
    </Icon>
  );
}

function LockIcon(props) {
  return (
    <Icon {...props}>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </Icon>
  );
}

function MailIcon(props) {
  return (
    <Icon {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </Icon>
  );
}

const METHOD_ICONS = {
  card: CardIcon,
  bank: BankIcon,
  cash: CashIcon,
};

function TrustItem({ icon, label }) {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-xl bg-brand-cream px-2 py-2.5 text-center">
      <span className="text-brand-orange-ink">{icon}</span>
      <span className="text-[10px] font-bold leading-3 text-muted">{label}</span>
    </div>
  );
}

export default function PaymentTrustCard({ payments = {}, pickupEnabled = true }) {
  const transferDiscount = Number(payments.transferDiscountPercent) || 0;
  const methods = [
    payments.mercadopagoAvailable
      ? {
          key: 'mercadopago',
          type: 'card',
          title: 'Mercado Pago',
          detail: 'Tarjetas, débito y dinero en cuenta.',
        }
      : null,
    payments.transferEnabled !== false
      ? {
          key: 'transfer',
          type: 'bank',
          title: 'Transferencia bancaria',
          detail: 'Transferí y enviá el comprobante.',
          badge: transferDiscount > 0 ? `${transferDiscount}% OFF` : 'Sin recargo',
        }
      : null,
    payments.cashEnabled !== false && pickupEnabled
      ? {
          key: 'cash',
          type: 'cash',
          title: 'Efectivo al retirar',
          detail: 'Disponible solo con retiro en el local.',
        }
      : null,
  ].filter(Boolean);

  return (
    <section className="overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-soft">
      <div className="bg-gradient-to-r from-brand-orange to-brand-coral px-5 py-4 text-brand-ink">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/40 ring-1 ring-brand-ink/10">
            <ShieldIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-black">Pagos y compra segura</h2>
            <p className="mt-0.5 text-xs text-brand-ink/80">
              Checkout protegido y confirmación por email.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
            Medios disponibles
          </p>

          {methods.length ? (
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {methods.map((method) => {
                const MethodIcon = METHOD_ICONS[method.type];

                return (
                  <div
                    key={method.key}
                    className="flex items-start gap-3 rounded-2xl border border-brand-ink/5 bg-white px-3 py-3"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-orange/10 text-brand-orange-ink">
                      <MethodIcon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <p className="text-sm font-bold text-text">{method.title}</p>
                        {method.badge ? (
                          <span className="shrink-0 rounded-full bg-brand-orange/10 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-brand-orange-ink">
                            {method.badge}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-4 text-muted">{method.detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mt-2 rounded-base bg-surface p-3 text-xs text-muted">
              Consultanos por los medios de pago disponibles.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-brand-ink/5 bg-brand-cream/60 p-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
            Compra protegida
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            <TrustItem icon={<LockIcon />} label="Pago seguro" />
            <TrustItem icon={<MailIcon />} label="Confirmación" />
            <TrustItem icon={<ShieldIcon />} label="Compra protegida" />
          </div>
          <Link
            href="/preguntas-frecuentes"
            className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-brand-orange-ink underline-offset-4 hover:underline"
          >
            Ver preguntas frecuentes
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
