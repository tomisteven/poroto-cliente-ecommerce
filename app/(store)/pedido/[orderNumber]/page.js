import OrderDetail from '@/components/store/order-detail';
import { getPublicSettings } from '@/lib/settings';

export const metadata = {
  title: 'Detalle del pedido',
  robots: { index: false, follow: false },
};

export default async function OrderPage({ params, searchParams }) {
  const { orderNumber } = await params;
  const { email } = await searchParams;
  const settings = await getPublicSettings();

  return (
    <div className="container-page py-10">
      <OrderDetail orderNumber={orderNumber} initialEmail={email || ''} settings={settings?.site} />
    </div>
  );
}
