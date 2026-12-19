import OrderDetail from '@/components/store/order-detail';
import { getPublicSettings } from '@/lib/settings';

export const metadata = {
  title: 'Seguimiento de pedido',
  robots: { index: false, follow: false },
};

function firstString(value) {
  if (Array.isArray(value)) return typeof value[0] === 'string' ? value[0] : '';
  return typeof value === 'string' ? value : '';
}

export default async function TrackingOrderPage({ params, searchParams }) {
  const [{ orderNumber }, query, settings] = await Promise.all([
    params,
    searchParams,
    getPublicSettings(),
  ]);
  const verification = firstString(query?.email) || firstString(query?.verification);
  const paymentResult = firstString(query?.pago);

  return (
    <div className="min-h-screen bg-brand-cream/40">
      <div className="container-page py-8 sm:py-10">
        <OrderDetail
          key={orderNumber}
          orderNumber={orderNumber}
          initialVerification={verification}
          paymentResult={paymentResult}
          settings={settings?.site || {}}
        />
      </div>
    </div>
  );
}
