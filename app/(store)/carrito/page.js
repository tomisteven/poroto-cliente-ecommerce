import CartView from '@/components/store/cart-view';

export const metadata = {
  title: 'Carrito',
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return (
    <div className="container-page py-10">
      <header className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wide text-primary">Tu compra</p>
        <h1 className="mt-1 text-3xl font-extrabold">Carrito</h1>
      </header>
      <CartView />
    </div>
  );
}
