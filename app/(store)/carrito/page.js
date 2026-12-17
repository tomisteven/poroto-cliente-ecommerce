import CartView from '@/components/store/cart-view';
import SubscriptionPromo from '@/components/store/subscription-promo';

export const metadata = {
  title: 'Carrito',
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return (
    <div className="container-page py-10">
      <header className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wide text-primary-ink">Tu compra</p>
        <h1 className="mt-1 text-3xl font-extrabold">Carrito</h1>
      </header>
      <CartView />
      <div className="mt-8">
        <SubscriptionPromo context="cart" variant="compact" />
      </div>
    </div>
  );
}
