import CheckoutForm from '@/components/store/checkout-form';
import { getPublicSettings } from '@/lib/settings';

export const metadata = {
  title: 'Checkout',
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const settings = await getPublicSettings();
  const isWhatsapp = settings?.site?.checkout?.mode === 'whatsapp';

  return (
    <div className="container-page py-10">
      <header className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wide text-primary-ink">
          {isWhatsapp ? 'Pedido por WhatsApp' : 'Último paso'}
        </p>
        <h1 className="mt-1 text-3xl font-extrabold">
          {isWhatsapp ? 'Pedir por WhatsApp' : 'Finalizar compra'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          {isWhatsapp
            ? 'Completá tus datos y el resumen del pedido. Al confirmar se abre WhatsApp para coordinar pago y entrega.'
            : 'Completá tus datos, elegí cómo recibir el pedido y el medio de pago.'}
        </p>
      </header>
      <CheckoutForm settings={settings?.site} />
    </div>
  );
}
