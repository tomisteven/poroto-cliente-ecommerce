'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useCartStore } from '@/lib/cart-store';
import { formatCurrency, formatNumber } from '@/lib/format';
import ProductShippingPayments from './product-shipping-payments';
import PriceUpdatedBadge from './price-updated-badge';

function PriceHeader({ price, compareAt, suffix = '', savings = 0, discountPercent = 0, inStock, stock, priceDate = '' }) {
  const stockText = inStock
    ? Number(stock) > 0
      ? `${stock} disponibles`
      : 'Disponible'
    : 'Sin stock';

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-orange-ink">
            Precio
          </p>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-[2.15rem] font-black leading-none tracking-tight text-brand-ink">
              {formatCurrency(price)}
            </span>
            {suffix ? <span className="text-sm font-bold text-muted">{suffix}</span> : null}
            {compareAt ? (
              <span className="text-sm font-semibold text-muted line-through">
                {formatCurrency(compareAt)}
              </span>
            ) : null}
          </div>
          {savings > 0 || discountPercent > 0 ? (
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              {discountPercent > 0 ? (
                <span className="rounded-full bg-brand-coral-ink px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-white">
                  -{discountPercent}%
                </span>
              ) : null}
              {savings > 0 ? (
                <p className="text-xs font-extrabold text-brand-coral-ink">
                  Ahorrás {formatCurrency(savings)}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${
            inStock ? 'bg-brand-mint text-brand-teal-ink' : 'bg-brand-rose text-brand-coral-ink'
          }`}
        >
          {stockText}
        </span>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <PriceUpdatedBadge variant="detail" date={priceDate} />
      </div>
    </div>
  );
}

function StepButton({ children, onClick, label, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex h-10 w-10 items-center justify-center text-lg font-bold text-brand-ink/70 transition hover:bg-brand-cream hover:text-brand-orange-ink disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function QuantityBox({ children }) {
  return (
    <div className="inline-flex shrink-0 items-center overflow-hidden rounded-full border border-brand-ink/10 bg-white shadow-sm">
      {children}
    </div>
  );
}

const KG_PRESETS = [
  { value: 0.5, label: '500 g' },
  { value: 1, label: '1 kg' },
  { value: 2, label: '2 kg' },
];

function normalizeKgSelection(value, minKg, stepKg) {
  const numeric = Number(value);
  let kg = Number.isFinite(numeric) ? Math.max(numeric, minKg) : minKg;
  if (stepKg > 0) kg = Math.round(kg / stepKg) * stepKg;
  if (kg < minKg) kg = minKg;
  return Math.round(kg * 1000) / 1000;
}

function optionAvailableStock(option, product) {
  if (option.stock !== null && option.stock !== undefined) {
    return Number(option.stock) || 0;
  }
  if (product.type === 'bulk') {
    const weight = Number(option.weightKg) || 0;
    const stockKg = Number(product.stockKg) || 0;
    return weight > 0 ? Math.floor(stockKg / weight + 1e-9) : 0;
  }
  return Number(product.stock) || 0;
}

function OptionSelector({ options, value, onChange, product, title = 'Peso neto' }) {
  return (
    <div className="mt-4">
      <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-brand-ink/70">
        {title}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => {
          const active = option.id === value;
          const available = optionAvailableStock(option, product);
          const out = available <= 0;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange(option.id)}
              disabled={out}
              aria-pressed={active}
              className={`min-w-[84px] rounded-2xl border px-3 py-2 text-left transition ${
                active
                  ? 'border-brand-orange bg-brand-orange/10 shadow-sm'
                  : 'border-brand-ink/10 bg-white hover:border-brand-orange/50'
              } ${out ? 'cursor-not-allowed opacity-45' : ''}`}
            >
              <span
                className={`block text-sm font-black leading-tight ${
                  active ? 'text-brand-orange-ink' : 'text-brand-ink'
                }`}
              >
                {option.label}
              </span>
              <span className="mt-0.5 block text-[11px] font-bold text-muted">
                {formatCurrency(option.price)}
              </span>
              {out ? (
                <span className="mt-0.5 block text-[10px] font-bold uppercase text-brand-coral-ink">
                  Sin stock
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function ProductPurchase({ product, bulkConfig = {}, settings = {} }) {
  const addUnit = useCartStore((state) => state.addUnit);
  const addBulk = useCartStore((state) => state.addBulk);

  const options = Array.isArray(product.options) ? product.options : [];
  const hasOptions = options.length > 0;

  const [selectedOptionId, setSelectedOptionId] = useState(options[0]?.id || '');
  const [quantity, setQuantity] = useState(1);
  const [mode, setMode] = useState('kg');
  const [bulkView, setBulkView] = useState(hasOptions ? 'bags' : 'kg');
  const [unitMode, setUnitMode] = useState('unit');
  const [kg, setKg] = useState(() => {
    const baseMin = Number(product.bulkMinKg ?? bulkConfig.minKg ?? 0.5);
    return product.type === 'unit' ? Math.max(baseMin, 1) : baseMin;
  });
  const [customKg, setCustomKg] = useState(false);
  const [amount, setAmount] = useState(Number(product.bulkMinAmount ?? bulkConfig.minAmount ?? 1000));
  const [added, setAdded] = useState(false);

  const selectedOption =
    options.find((option) => option.id === selectedOptionId) || options[0] || null;

  const minKg = Number(product.bulkMinKg ?? bulkConfig.minKg ?? 0.5);
  const stepKg = Number(product.bulkStepKg ?? bulkConfig.stepKg ?? 0.5) || 0.5;
  const pricePerKg = Number(product.pricePerKg) || 0;
  const sellUnitByKg = product.type !== 'bulk' && Boolean(product.saleByKg) && pricePerKg > 0;
  const kgStock = Number(product.stockKg) || 0;
  const kgInStock = kgStock > 0;
  const unitPrice = Number(product.effectivePrice) || 0;
  const unitCompareAt = !hasOptions && product.onOffer ? Number(product.price) || 0 : 0;
  const unitSavings = product.onOffer ? Math.max(unitCompareAt - unitPrice, 0) : 0;
  const unitDiscountPercent =
    unitCompareAt > 0 && unitPrice < unitCompareAt
      ? Math.round(((unitCompareAt - unitPrice) / unitCompareAt) * 100)
      : 0;

  const optionPrice = Number(selectedOption?.price) || 0;
  const optionStock = selectedOption ? optionAvailableStock(selectedOption, product) : 0;
  const optionWeightKg =
    Number(selectedOption?.weightKg) || Number(product.weightKg) || 0;
  const optionInStock = selectedOption ? optionStock > 0 : false;
  const maxQuantity = optionStock > 0 ? optionStock : undefined;

  const calculatedKg = useMemo(() => {
    if (mode === 'amount') {
      const raw = amount / pricePerKg || minKg;
      return Math.max(Math.round(raw / stepKg) * stepKg, minKg);
    }
    return Math.max(Math.round(kg / stepKg) * stepKg, minKg);
  }, [amount, kg, minKg, mode, pricePerKg, stepKg]);

  const bulkSubtotal = Math.round(calculatedKg * pricePerKg);
  const optionSubtotal = Math.round(optionPrice * quantity);

  const notifyAdded = () => {
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  const selectOption = (optionId) => {
    setSelectedOptionId(optionId);
    setQuantity(1);
  };

  const changeQuantity = (next, cap) => {
    const parsed = Math.floor(Number(next) || 1);
    setQuantity(Math.min(Math.max(parsed, 1), cap || Infinity));
  };

  const optionQuantityBox = (
    <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-brand-ink/5 bg-brand-cream/60 px-3 py-2.5">
      <div className="min-w-0">
        <label className="block text-xs font-extrabold text-brand-ink" htmlFor="variant-quantity">
          Cantidad
        </label>
        <p className="mt-0.5 text-[11px] text-muted">
          {selectedOption ? `${selectedOption.label} por bolsa` : 'Elegí cuántas querés'}
        </p>
      </div>
      <QuantityBox>
        <StepButton
          label="Restar unidad"
          onClick={() => changeQuantity(quantity - 1, maxQuantity)}
          disabled={quantity <= 1}
        >
          −
        </StepButton>
        <input
          id="variant-quantity"
          type="number"
          min="1"
          max={maxQuantity}
          value={quantity}
          onChange={(event) => changeQuantity(event.target.value, maxQuantity)}
          onFocus={(event) => event.target.select()}
          className="h-10 w-12 border-x border-brand-ink/10 bg-white text-center text-sm font-black text-brand-ink outline-none focus:bg-brand-cream"
          aria-label="Cantidad"
        />
        <StepButton
          label="Sumar unidad"
          onClick={() => changeQuantity(quantity + 1, maxQuantity)}
        >
          +
        </StepButton>
      </QuantityBox>
    </div>
  );

  const optionTotalBox = (
    <div className="mt-3 flex items-end justify-between gap-3 rounded-2xl bg-brand-sun/40 p-3.5">
      <div>
        <p className="text-sm font-black text-brand-ink">Total</p>
        <p className="mt-0.5 text-[11px] text-brand-ink/70">
          {quantity} {quantity === 1 ? 'unidad' : 'unidades'} · {formatCurrency(optionPrice)} c/u
        </p>
      </div>
      <p className="text-2xl font-black leading-none text-brand-ink">
        {formatCurrency(optionSubtotal)}
      </p>
    </div>
  );

  const kgPresets = KG_PRESETS.map((preset) => ({
    ...preset,
    valid:
      Math.abs(normalizeKgSelection(preset.value, minKg, stepKg) - preset.value) < 0.001,
  })).filter((preset) => preset.valid);
  const activePreset = customKg
    ? null
    : kgPresets.find((preset) => Math.abs(Number(kg) - preset.value) < 0.001)?.value;
  const showCustomKg = customKg || !activePreset;

  const selectKgPreset = (value) => {
    setCustomKg(false);
    setKg(value);
  };

  const selectCustomKg = () => {
    setCustomKg(true);
    setKg((current) => {
      const isPreset = KG_PRESETS.some(
        (preset) => Math.abs(Number(current) - preset.value) < 0.001
      );
      if (!isPreset) return Number(current) || Math.round((2 + stepKg) * 1000) / 1000;
      return Math.round((2 + stepKg) * 1000) / 1000;
    });
  };

  const kgSelectorBlock = (
    <div className="mt-3 rounded-2xl border border-brand-ink/5 bg-brand-cream/60 p-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold text-brand-ink">Cantidad</p>
          <p className="mt-0.5 text-[11px] text-muted">Elegí cuántos kilos querés</p>
        </div>
        <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-extrabold text-brand-orange-ink shadow-sm">
          {formatNumber(calculatedKg)} kg
        </span>
      </div>

      <div
        className="mt-3 grid gap-2"
        style={{ gridTemplateColumns: `repeat(${kgPresets.length + 1}, minmax(0, 1fr))` }}
      >
        {kgPresets.map((preset) => {
          const active = activePreset === preset.value;
          return (
            <button
              key={preset.value}
              type="button"
              onClick={() => selectKgPreset(preset.value)}
              aria-pressed={active}
              className={`rounded-xl border px-1.5 py-2.5 text-xs font-extrabold transition ${
                active
                  ? 'border-brand-orange bg-brand-orange/15 text-brand-orange-ink shadow-sm'
                  : 'border-brand-ink/10 bg-white text-brand-ink hover:border-brand-orange/50'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={selectCustomKg}
          aria-pressed={showCustomKg}
          className={`rounded-xl border px-1.5 py-2.5 text-xs font-extrabold transition ${
            showCustomKg
              ? 'border-brand-orange bg-brand-orange/15 text-brand-orange-ink shadow-sm'
              : 'border-brand-ink/10 bg-white text-brand-ink hover:border-brand-orange/50'
          }`}
        >
          Otro
        </button>
      </div>

      {showCustomKg ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-ink/5 bg-white px-3 py-2.5">
          <p className="text-[11px] font-semibold text-muted">
            Mín. {formatNumber(minKg)} kg · pasos de {formatNumber(stepKg)} kg
          </p>
          <QuantityBox>
            <StepButton
              label="Restar kilos"
              onClick={() => setKg((value) => Math.max(value - stepKg, minKg))}
            >
              −
            </StepButton>
            <input
              type="number"
              min={minKg}
              step={stepKg}
              value={kg}
              onChange={(event) => setKg(Number(event.target.value) || minKg)}
              onFocus={(event) => event.target.select()}
              className="h-10 w-16 border-x border-brand-ink/10 bg-white text-center text-sm font-black text-brand-ink outline-none focus:bg-brand-cream"
              aria-label="Kilos a elección"
            />
            <StepButton
              label="Sumar kilos"
              onClick={() => setKg((value) => value + stepKg)}
            >
              +
            </StepButton>
          </QuantityBox>
        </div>
      ) : null}
    </div>
  );

  if (product.type === 'bulk') {
    const activeSubtotal = bulkView === 'bags' ? optionSubtotal : bulkSubtotal;
    const activeWeight = bulkView === 'bags' ? optionWeightKg * quantity : calculatedKg;

    return (
      <div className="overflow-hidden rounded-[1.6rem] border border-white/80 bg-white shadow-soft">
        <div className="p-4 sm:p-5">
          <PriceHeader
            price={pricePerKg}
            suffix="/kg"
            inStock={product.inStock}
            stock={product.stock}
            priceDate={product.priceUpdatedDate}
          />

          {hasOptions ? (
            <div className="mt-4 flex rounded-full border border-brand-ink/5 bg-brand-cream p-1">
              <button
                type="button"
                onClick={() => setBulkView('bags')}
                className={`flex-1 rounded-full px-3 py-2 text-xs font-extrabold transition ${
                  bulkView === 'bags'
                    ? 'bg-white text-brand-orange-ink shadow-sm'
                    : 'text-brand-ink/70'
                }`}
              >
                En bolsa
              </button>
              <button
                type="button"
                onClick={() => setBulkView('kg')}
                className={`flex-1 rounded-full px-3 py-2 text-xs font-extrabold transition ${
                  bulkView === 'kg'
                    ? 'bg-white text-brand-orange-ink shadow-sm'
                    : 'text-brand-ink/70'
                }`}
              >
                Por kilos
              </button>
            </div>
          ) : null}

          {bulkView === 'bags' && hasOptions ? (
            <>
              <OptionSelector
                options={options}
                value={selectedOption?.id}
                onChange={selectOption}
                product={product}
                title="Peso neto"
              />
              {optionQuantityBox}
              {optionTotalBox}

              <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
                <button
                  type="button"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-orange px-5 py-3.5 text-sm font-extrabold text-white shadow-glow transition hover:-translate-y-0.5 hover:bg-brand-orange/90 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={!selectedOption || !optionInStock}
                  onClick={() => {
                    addUnit(product, quantity, { ...selectedOption, stock: optionStock });
                    notifyAdded();
                  }}
                >
                  {added
                    ? 'Agregado al carrito'
                    : optionInStock
                      ? 'Agregar al carrito'
                      : 'Sin stock'}
                  {!added && optionInStock ? <span aria-hidden="true">→</span> : null}
                </button>
                <Link
                  href="/carrito"
                  className="inline-flex items-center justify-center rounded-full border border-brand-ink/10 bg-white px-4 py-3 text-sm font-extrabold text-brand-ink transition hover:border-brand-teal hover:text-brand-teal-ink"
                >
                  Ver carrito
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="mt-4 flex rounded-full border border-brand-ink/5 bg-brand-cream p-1">
                <button
                  type="button"
                  onClick={() => setMode('kg')}
                  className={`flex-1 rounded-full px-3 py-2 text-xs font-extrabold transition ${
                    mode === 'kg' ? 'bg-white text-brand-orange-ink shadow-sm' : 'text-brand-ink/70'
                  }`}
                >
                  Por kilos
                </button>
                <button
                  type="button"
                  onClick={() => setMode('amount')}
                  className={`flex-1 rounded-full px-3 py-2 text-xs font-extrabold transition ${
                    mode === 'amount' ? 'bg-white text-brand-orange-ink shadow-sm' : 'text-brand-ink/70'
                  }`}
                >
                  Por monto
                </button>
              </div>

              {mode === 'kg' ? (
                kgSelectorBlock
              ) : (
                <div className="mt-3 rounded-2xl border border-brand-ink/5 bg-brand-cream/60 p-3">
                  <label className="field-label" htmlFor="bulk-amount">
                    Monto aproximado
                  </label>
                  <input
                    id="bulk-amount"
                    type="number"
                    min={product.bulkMinAmount ?? bulkConfig.minAmount ?? 1000}
                    step={bulkConfig.stepAmount || 100}
                    value={amount}
                    onChange={(event) => setAmount(Number(event.target.value) || 0)}
                    onFocus={(event) => event.target.select()}
                    className="field-input border-brand-ink/10 bg-white"
                  />
                  <p className="mt-1 text-[11px] text-muted">
                    Equivale a {formatNumber(calculatedKg)} kg. Ajustamos al paso de{' '}
                    {formatNumber(stepKg)} kg.
                  </p>
                </div>
              )}

              <div className="mt-3 flex items-end justify-between gap-3 rounded-2xl bg-brand-sun/40 p-3.5">
                <div>
                  <p className="text-sm font-black text-brand-ink">Total estimado</p>
                  <p className="mt-0.5 text-[11px] text-brand-ink/70">
                    {formatNumber(calculatedKg)} kg · {formatCurrency(pricePerKg)}/kg
                  </p>
                </div>
                <p className="text-2xl font-black leading-none text-brand-ink">
                  {formatCurrency(bulkSubtotal)}
                </p>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
                <button
                  type="button"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-orange px-5 py-3.5 text-sm font-extrabold text-white shadow-glow transition hover:-translate-y-0.5 hover:bg-brand-orange/90 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={!product.inStock}
                  onClick={() => {
                    addBulk(product, calculatedKg);
                    notifyAdded();
                  }}
                >
                  {added ? 'Agregado al carrito' : product.inStock ? 'Agregar al carrito' : 'Sin stock'}
                  {!added && product.inStock ? <span aria-hidden="true">→</span> : null}
                </button>
                <Link
                  href="/carrito"
                  className="inline-flex items-center justify-center rounded-full border border-brand-ink/10 bg-white px-4 py-3 text-sm font-extrabold text-brand-ink transition hover:border-brand-teal hover:text-brand-teal-ink"
                >
                  Ver carrito
                </Link>
              </div>
            </>
          )}
        </div>

        <div className="border-t border-brand-ink/5 bg-brand-cream/60 p-4 sm:p-5">
          <ProductShippingPayments
            product={product}
            settings={settings}
            subtotal={activeSubtotal}
            weightKg={activeWeight}
            embedded
          />
        </div>
      </div>
    );
  }

  const showUnitKgMode = sellUnitByKg && unitMode === 'kg';

  const unitModeToggle = sellUnitByKg ? (
    <div className="mt-4 flex rounded-full border border-brand-ink/5 bg-brand-cream p-1">
      <button
        type="button"
        onClick={() => setUnitMode('unit')}
        className={`flex-1 rounded-full px-3 py-2 text-xs font-extrabold transition ${
          unitMode === 'unit' ? 'bg-white text-brand-orange-ink shadow-sm' : 'text-brand-ink/70'
        }`}
      >
        {hasOptions ? 'En bolsa' : 'Por unidad'}
      </button>
      <button
        type="button"
        onClick={() => setUnitMode('kg')}
        className={`flex-1 rounded-full px-3 py-2 text-xs font-extrabold transition ${
          unitMode === 'kg' ? 'bg-white text-brand-orange-ink shadow-sm' : 'text-brand-ink/70'
        }`}
      >
        Por kilos
      </button>
    </div>
  ) : null;

  const unitKgBlock = (
    <>
      {kgSelectorBlock}

      <div className="mt-3 flex items-end justify-between gap-3 rounded-2xl bg-brand-sun/40 p-3.5">
        <div>
          <p className="text-sm font-black text-brand-ink">Total estimado</p>
          <p className="mt-0.5 text-[11px] text-brand-ink/70">
            {formatNumber(calculatedKg)} kg · {formatCurrency(pricePerKg)}/kg
          </p>
        </div>
        <p className="text-2xl font-black leading-none text-brand-ink">
          {formatCurrency(bulkSubtotal)}
        </p>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
        <button
          type="button"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-orange px-5 py-3.5 text-sm font-extrabold text-white shadow-glow transition hover:-translate-y-0.5 hover:bg-brand-orange/90 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={!kgInStock}
          onClick={() => {
            addBulk(product, calculatedKg);
            notifyAdded();
          }}
        >
          {added ? 'Agregado al carrito' : kgInStock ? 'Agregar al carrito' : 'Sin stock'}
          {!added && kgInStock ? <span aria-hidden="true">→</span> : null}
        </button>
        <Link
          href="/carrito"
          className="inline-flex items-center justify-center rounded-full border border-brand-ink/10 bg-white px-4 py-3 text-sm font-extrabold text-brand-ink transition hover:border-brand-teal hover:text-brand-teal-ink"
        >
          Ver carrito
        </Link>
      </div>
    </>
  );

  return (
    <div className="overflow-hidden rounded-[1.6rem] border border-white/80 bg-white shadow-soft">
      <div className="p-4 sm:p-5">
        {showUnitKgMode ? (
          <PriceHeader
            price={pricePerKg}
            suffix="/kg"
            inStock={kgInStock}
            stock={kgStock}
            priceDate={product.priceUpdatedDate}
          />
        ) : hasOptions ? (
          <PriceHeader
            price={optionPrice}
            inStock={optionInStock}
            stock={optionStock}
            priceDate={product.priceUpdatedDate}
          />
        ) : (
          <PriceHeader
            price={unitPrice}
            compareAt={unitCompareAt}
            savings={unitSavings}
            discountPercent={unitDiscountPercent}
            inStock={product.inStock}
            stock={product.stock}
            priceDate={product.priceUpdatedDate}
          />
        )}

        {unitModeToggle}

        {showUnitKgMode ? unitKgBlock : null}

        {!showUnitKgMode && hasOptions ? (
          <>
            <OptionSelector
              options={options}
              value={selectedOption?.id}
              onChange={selectOption}
              product={product}
            />

            {optionQuantityBox}
            {optionTotalBox}

            <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-orange px-5 py-3.5 text-sm font-extrabold text-white shadow-glow transition hover:-translate-y-0.5 hover:bg-brand-orange/90 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={!selectedOption || !optionInStock}
                onClick={() => {
                  addUnit(product, quantity, { ...selectedOption, stock: optionStock });
                  notifyAdded();
                }}
              >
                {added ? 'Agregado al carrito' : optionInStock ? 'Agregar al carrito' : 'Sin stock'}
                {!added && optionInStock ? <span aria-hidden="true">→</span> : null}
              </button>
              <Link
                href="/carrito"
                className="inline-flex items-center justify-center rounded-full border border-brand-ink/10 bg-white px-4 py-3 text-sm font-extrabold text-brand-ink transition hover:border-brand-teal hover:text-brand-teal-ink"
              >
                Ver carrito
              </Link>
            </div>
          </>
        ) : null}

        {!showUnitKgMode && !hasOptions ? (
          <>
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-brand-ink/5 bg-brand-cream/60 px-3 py-2.5">
              <div className="min-w-0">
                <label className="block text-xs font-extrabold text-brand-ink" htmlFor="quantity">
                  Cantidad
                </label>
                <p className="mt-0.5 text-[11px] text-muted">Elegí cuántas unidades querés</p>
              </div>
              <QuantityBox>
                <StepButton
                  label="Restar unidad"
                  onClick={() =>
                    changeQuantity(
                      quantity - 1,
                      Number(product.stock) > 0 ? Number(product.stock) : undefined
                    )
                  }
                  disabled={quantity <= 1}
                >
                  −
                </StepButton>
                <input
                  id="quantity"
                  type="number"
                  min="1"
                  max={Number(product.stock) > 0 ? Number(product.stock) : undefined}
                  value={quantity}
                  onChange={(event) =>
                    changeQuantity(
                      event.target.value,
                      Number(product.stock) > 0 ? Number(product.stock) : undefined
                    )
                  }
                  onFocus={(event) => event.target.select()}
                  className="h-10 w-12 border-x border-brand-ink/10 bg-white text-center text-sm font-black text-brand-ink outline-none focus:bg-brand-cream"
                />
                <StepButton
                  label="Sumar unidad"
                  onClick={() =>
                    changeQuantity(
                      quantity + 1,
                      Number(product.stock) > 0 ? Number(product.stock) : undefined
                    )
                  }
                >
                  +
                </StepButton>
              </QuantityBox>
            </div>

            <div className="mt-3 flex items-end justify-between gap-3 rounded-2xl bg-brand-sun/40 p-3.5">
              <div>
                <p className="text-sm font-black text-brand-ink">Total</p>
                <p className="mt-0.5 text-[11px] text-brand-ink/70">
                  {quantity} {quantity === 1 ? 'unidad' : 'unidades'} ·{' '}
                  {formatCurrency(unitPrice)} c/u
                </p>
              </div>
              <p className="text-2xl font-black leading-none text-brand-ink">
                {formatCurrency(unitPrice * quantity)}
              </p>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-orange px-5 py-3.5 text-sm font-extrabold text-white shadow-glow transition hover:-translate-y-0.5 hover:bg-brand-orange/90 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={!product.inStock}
                onClick={() => {
                  addUnit(product, quantity);
                  notifyAdded();
                }}
              >
                {added ? 'Agregado al carrito' : product.inStock ? 'Agregar al carrito' : 'Sin stock'}
                {!added && product.inStock ? <span aria-hidden="true">→</span> : null}
              </button>
              <Link
                href="/carrito"
                className="inline-flex items-center justify-center rounded-full border border-brand-ink/10 bg-white px-4 py-3 text-sm font-extrabold text-brand-ink transition hover:border-brand-teal hover:text-brand-teal-ink"
              >
                Ver carrito
              </Link>
            </div>
          </>
        ) : null}
      </div>

      <div className="border-t border-brand-ink/5 bg-brand-cream/60 p-4 sm:p-5">
        <ProductShippingPayments
          product={product}
          settings={settings}
          subtotal={
            showUnitKgMode
              ? bulkSubtotal
              : hasOptions
                ? optionSubtotal
                : unitPrice * quantity
          }
          weightKg={
            showUnitKgMode
              ? calculatedKg
              : hasOptions
                ? optionWeightKg * quantity
                : (Number(product.weightKg) || 0) * quantity
          }
          embedded
        />
      </div>
    </div>
  );
}
