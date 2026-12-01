'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useCartStore } from '@/lib/cart-store';
import { formatCurrency, formatNumber } from '@/lib/format';
import ProductShippingPayments from './product-shipping-payments';

function PriceHeader({ price, compareAt, suffix = '', savings = 0, discountPercent = 0, inStock, stock }) {
  const stockText = inStock
    ? Number(stock) > 0
      ? `${stock} disponibles`
      : 'Disponible'
    : 'Sin stock';

  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">Precio</p>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-3xl font-extrabold leading-none tracking-tight text-text">
            {formatCurrency(price)}
          </span>
          {suffix ? <span className="text-sm font-semibold text-muted">{suffix}</span> : null}
          {compareAt ? (
            <span className="text-sm font-semibold text-muted line-through">
              {formatCurrency(compareAt)}
            </span>
          ) : null}
        </div>
        {savings > 0 || discountPercent > 0 ? (
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {discountPercent > 0 ? (
              <span className="rounded-full bg-secondary/10 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-secondary">
                -{discountPercent}%
              </span>
            ) : null}
            {savings > 0 ? (
              <p className="text-xs font-bold text-primary">Ahorrás {formatCurrency(savings)}</p>
            ) : null}
          </div>
        ) : null}
      </div>
      <span
        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${
          inStock ? 'bg-success/10 text-success' : 'bg-error/10 text-error'
        }`}
      >
        {stockText}
      </span>
    </div>
  );
}

function StepButton({ children, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center text-lg font-bold text-muted transition hover:bg-surface hover:text-primary"
    >
      {children}
    </button>
  );
}

export default function ProductPurchase({ product, bulkConfig = {}, settings = {} }) {
  const addUnit = useCartStore((state) => state.addUnit);
  const addBulk = useCartStore((state) => state.addBulk);
  const [quantity, setQuantity] = useState(1);
  const [mode, setMode] = useState('kg');
  const [kg, setKg] = useState(Number(product.bulkMinKg ?? bulkConfig.minKg ?? 0.5));
  const [amount, setAmount] = useState(Number(product.bulkMinAmount ?? bulkConfig.minAmount ?? 1000));
  const [added, setAdded] = useState(false);

  const minKg = Number(product.bulkMinKg ?? bulkConfig.minKg ?? 0.5);
  const stepKg = Number(product.bulkStepKg ?? bulkConfig.stepKg ?? 0.5) || 0.5;
  const pricePerKg = Number(product.pricePerKg) || 0;
  const unitPrice = Number(product.effectivePrice) || 0;
  const unitCompareAt = product.onOffer ? Number(product.price) || 0 : 0;
  const unitSavings = product.onOffer ? Math.max(unitCompareAt - unitPrice, 0) : 0;
  const unitDiscountPercent =
    unitCompareAt > 0 && unitPrice < unitCompareAt
      ? Math.round(((unitCompareAt - unitPrice) / unitCompareAt) * 100)
      : 0;
  const maxQuantity = Number(product.stock) > 0 ? Number(product.stock) : undefined;

  const calculatedKg = useMemo(() => {
    if (mode === 'amount') {
      const raw = amount / pricePerKg || minKg;
      return Math.max(Math.round(raw / stepKg) * stepKg, minKg);
    }
    return Math.max(Math.round(kg / stepKg) * stepKg, minKg);
  }, [amount, kg, minKg, mode, pricePerKg, stepKg]);

  const bulkSubtotal = Math.round(calculatedKg * pricePerKg);
  const unitSubtotal = Math.round(unitPrice * quantity);

  const notifyAdded = () => {
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  const changeUnitQuantity = (next) => {
    const parsed = Math.floor(Number(next) || 1);
    setQuantity(Math.min(Math.max(parsed, 1), maxQuantity || Infinity));
  };

  if (product.type === 'bulk') {
    return (
      <div className="overflow-hidden rounded-card border border-border bg-background shadow-card">
        <div className="p-4 sm:p-5">
          <PriceHeader
            price={pricePerKg}
            suffix="/kg"
            inStock={product.inStock}
            stock={product.stock}
          />

          <div className="mt-4 flex rounded-button border border-border bg-surface p-1">
            <button
              type="button"
              onClick={() => setMode('kg')}
              className={`flex-1 rounded-button px-3 py-2 text-xs font-bold transition ${
                mode === 'kg' ? 'bg-background text-primary shadow-sm' : 'text-muted'
              }`}
            >
              Por kilos
            </button>
            <button
              type="button"
              onClick={() => setMode('amount')}
              className={`flex-1 rounded-button px-3 py-2 text-xs font-bold transition ${
                mode === 'amount' ? 'bg-background text-primary shadow-sm' : 'text-muted'
              }`}
            >
              Por monto
            </button>
          </div>

          {mode === 'kg' ? (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-base border border-border bg-surface px-3 py-2.5">
              <div>
                <label className="block text-xs font-extrabold text-text" htmlFor="bulk-kg">
                  Cantidad
                </label>
                <p className="mt-0.5 text-[11px] text-muted">
                  Mín. {formatNumber(minKg)} kg · pasos de {formatNumber(stepKg)} kg
                </p>
              </div>
              <div className="inline-flex shrink-0 items-center overflow-hidden rounded-button border border-border bg-background shadow-sm">
                <StepButton
                  label="Restar kilos"
                  onClick={() => setKg((value) => Math.max(value - stepKg, minKg))}
                >
                  −
                </StepButton>
                <input
                  id="bulk-kg"
                  type="number"
                  min={minKg}
                  step={stepKg}
                  value={kg}
                  onChange={(event) => setKg(Number(event.target.value) || minKg)}
                  onFocus={(event) => event.target.select()}
                  className="h-9 w-14 border-x border-border bg-background text-center text-sm font-extrabold text-text outline-none focus:bg-surface"
                  aria-label="Kilos"
                />
                <StepButton
                  label="Sumar kilos"
                  onClick={() => setKg((value) => value + stepKg)}
                >
                  +
                </StepButton>
              </div>
            </div>
          ) : (
            <div className="mt-3 rounded-base border border-border bg-surface p-3">
              <label className="field-label" htmlFor="bulk-amount">Monto aproximado</label>
              <input
                id="bulk-amount"
                type="number"
                min={product.bulkMinAmount ?? bulkConfig.minAmount ?? 1000}
                step={bulkConfig.stepAmount || 100}
                value={amount}
                onChange={(event) => setAmount(Number(event.target.value) || 0)}
                onFocus={(event) => event.target.select()}
                className="field-input"
              />
              <p className="mt-1 text-[11px] text-muted">
                Equivale a {formatNumber(calculatedKg)} kg. Ajustamos al paso de{' '}
                {formatNumber(stepKg)} kg.
              </p>
            </div>
          )}

          <div className="mt-3 flex items-end justify-between gap-3 border-t border-border pt-3">
            <div>
              <p className="text-sm font-extrabold text-text">Total estimado</p>
              <p className="mt-0.5 text-[11px] text-muted">
                {formatNumber(calculatedKg)} kg · {formatCurrency(pricePerKg)}/kg
              </p>
            </div>
            <p className="text-2xl font-extrabold leading-none text-text">
              {formatCurrency(bulkSubtotal)}
            </p>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
            <button
              type="button"
              className="btn-primary"
              disabled={!product.inStock}
              onClick={() => {
                addBulk(product, calculatedKg);
                notifyAdded();
              }}
            >
              {added ? 'Agregado al carrito' : product.inStock ? 'Agregar al carrito' : 'Sin stock'}
            </button>
            <Link href="/carrito" className="btn-outline px-4">Ver carrito</Link>
          </div>
        </div>

        <div className="border-t border-border bg-surface/60 p-4 sm:p-5">
          <ProductShippingPayments
            product={product}
            settings={settings}
            subtotal={bulkSubtotal}
            weightKg={calculatedKg}
            embedded
          />
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-card border border-border bg-background shadow-card">
      <div className="p-4 sm:p-5">
        <PriceHeader
          price={unitPrice}
          compareAt={unitCompareAt}
          savings={unitSavings}
          discountPercent={unitDiscountPercent}
          inStock={product.inStock}
          stock={product.stock}
        />

        <div className="mt-4 flex items-center justify-between gap-3 rounded-base border border-border bg-surface px-3 py-2.5">
          <div className="min-w-0">
            <label className="block text-xs font-extrabold text-text" htmlFor="quantity">
              Cantidad
            </label>
            <p className="mt-0.5 text-[11px] text-muted">Elegí cuántas unidades querés</p>
          </div>
          <div className="inline-flex shrink-0 items-center overflow-hidden rounded-button border border-border bg-background shadow-sm">
            <StepButton
              label="Restar unidad"
              onClick={() => changeUnitQuantity(quantity - 1)}
            >
              −
            </StepButton>
            <input
              id="quantity"
              type="number"
              min="1"
              max={maxQuantity}
              value={quantity}
              onChange={(event) => changeUnitQuantity(event.target.value)}
              onFocus={(event) => event.target.select()}
              className="h-9 w-11 border-x border-border bg-background text-center text-sm font-extrabold text-text outline-none focus:bg-surface"
            />
            <StepButton
              label="Sumar unidad"
              onClick={() => changeUnitQuantity(quantity + 1)}
            >
              +
            </StepButton>
          </div>
        </div>

        <div className="mt-3 flex items-end justify-between gap-3 border-t border-border pt-3">
          <div>
            <p className="text-sm font-extrabold text-text">Total</p>
            <p className="mt-0.5 text-[11px] text-muted">
              {quantity} {quantity === 1 ? 'unidad' : 'unidades'} · {formatCurrency(unitPrice)} c/u
            </p>
          </div>
          <p className="text-2xl font-extrabold leading-none text-text">
            {formatCurrency(unitSubtotal)}
          </p>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
          <button
            type="button"
            className="btn-primary"
            disabled={!product.inStock}
            onClick={() => {
              addUnit(product, quantity);
              notifyAdded();
            }}
          >
            {added ? 'Agregado al carrito' : product.inStock ? 'Agregar al carrito' : 'Sin stock'}
          </button>
          <Link href="/carrito" className="btn-outline px-4">Ver carrito</Link>
        </div>
      </div>

      <div className="border-t border-border bg-surface/60 p-4 sm:p-5">
        <ProductShippingPayments
          product={product}
          settings={settings}
          subtotal={unitSubtotal}
          weightKg={(Number(product.weightKg) || 0) * quantity}
          embedded
        />
      </div>
    </div>
  );
}
