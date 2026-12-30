'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { trackAddToCart } from '@/lib/analytics';

function lineKey(productId, type, optionId = '') {
  return `${productId}:${type}:${optionId || 'base'}`;
}

function unitPrice(product) {
  return Number(product.onOffer ? product.offerPrice : product.price) || 0;
}

function snapshot(product, type, option = null) {
  const base = {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    image: product.image?.url || '',
    sku: product.sku || '',
    type,
    categoryId: product.category?.id || '',
    categoryIds: (product.categories?.map((category) => category?.id).filter(Boolean) ||
      (product.category?.id ? [product.category.id] : [])),
    unitPrice: unitPrice(product),
    pricePerKg: Number(product.pricePerKg) || 0,
    weightKg: Number(product.weightKg) || 0,
    stock: Number(product.stock) || 0,
  };

  if (!option) return base;

  const label = String(option.label || '').trim();
  return {
    ...base,
    name: label ? `${product.name} — ${label}` : product.name,
    sku: option.sku || base.sku,
    optionId: option.id,
    optionLabel: label,
    optionWeightKg: Number(option.weightKg) || 0,
    unitPrice: Number(option.price) || 0,
    pricePerKg: 0,
    weightKg: Number(option.weightKg) || 0,
    stock:
      option.stock === null || option.stock === undefined
        ? Number(product.stock) || 0
        : Number(option.stock) || 0,
  };
}

function feedbackFromItem(item, fallback) {
  const source = item || fallback || {};
  return {
    token: `${Date.now()}-${Math.random()}`,
    key: source.key || '',
    name: source.name || 'Producto',
    image: source.image || '',
    type: source.type || 'unit',
    quantity: Number(source.quantity) || 0,
    kg: Number(source.kg) || 0,
    unitPrice: Number(source.unitPrice) || 0,
    pricePerKg: Number(source.pricePerKg) || 0,
  };
}

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      lastAdded: null,

      addUnit: (product, quantity = 1, option = null) => {
        const key = lineKey(product.id, 'unit', option?.id);
        const amount = Math.max(Math.floor(Number(quantity) || 1), 1);
        const available =
          option && option.stock !== null && option.stock !== undefined
            ? Number(option.stock) || 0
            : Number(product.stock) || 0;
        const items = [...get().items];
        const existing = items.find((item) => item.key === key);
        const previousQuantity = existing?.quantity || 0;

        if (existing) {
          existing.quantity = Math.min(
            existing.quantity + amount,
            available > 0 ? available : existing.quantity + amount
          );
          existing.unitPrice = option ? Number(option.price) || 0 : unitPrice(product);
          existing.stock = available || existing.stock;
        } else {
          items.push({
            key,
            ...snapshot(product, 'unit', option),
            quantity: Math.min(amount, available || amount),
            kg: 0,
          });
        }

        const added = items.find((item) => item.key === key);
        const addedQuantity = (added?.quantity || 0) - previousQuantity;
        if (addedQuantity > 0) {
          trackAddToCart({
            product,
            quantity: addedQuantity,
            unitPrice: added.unitPrice,
            variant: option ? option.label : undefined,
            itemId: option?.sku || product.sku || product.id,
          });
        }
        set({
          items,
          lastAdded: feedbackFromItem(added, {
            key,
            name: product.name,
            image: product.image?.url || '',
            type: 'unit',
            quantity: amount,
            unitPrice: unitPrice(product),
          }),
        });
      },

      addBulk: (product, kg) => {
        const key = lineKey(product.id, 'bulk');
        const amount = Math.max(Number(kg) || 0, 0);
        if (amount <= 0) return;
        const availableKg =
          Number(product.type === 'bulk' ? product.stock : product.stockKg) || 0;
        if (product.type !== 'bulk' && availableKg <= 0) return;
        const items = [...get().items];
        const existing = items.find((item) => item.key === key);
        const previousKg = existing?.kg || 0;

        if (existing) {
          existing.kg = Math.min(
            Math.round((existing.kg + amount) * 1000) / 1000,
            availableKg > 0 ? availableKg : existing.kg + amount
          );
          existing.pricePerKg = Number(product.pricePerKg) || existing.pricePerKg;
          existing.stock = availableKg || existing.stock;
        } else {
          const base = snapshot(product, 'bulk');
          items.push({
            ...base,
            name: product.type === 'bulk' ? base.name : `${product.name} — Por kg`,
            stock: availableKg,
            quantity: 0,
            kg: Math.min(amount, availableKg > 0 ? availableKg : amount),
          });
        }

        const added = items.find((item) => item.key === key);
        const addedKg = (added?.kg || 0) - previousKg;
        if (addedKg > 0) {
          trackAddToCart({
            product,
            quantity: addedKg,
            unitPrice: Number(product.pricePerKg) || 0,
            variant: product.type === 'bulk' ? undefined : 'Por kg',
            itemId: product.sku || product.id,
          });
        }
        set({
          items,
          lastAdded: feedbackFromItem(added, {
            key,
            name: added?.name || product.name,
            image: product.image?.url || '',
            type: 'bulk',
            kg: amount,
            pricePerKg: Number(product.pricePerKg) || 0,
          }),
        });
      },

      setQuantity: (key, quantity) => {
        set({
          items: get()
            .items.map((item) =>
              item.key === key
                ? { ...item, quantity: Math.max(Math.floor(Number(quantity) || 0), 0) }
                : item
            )
            .filter((item) => item.quantity > 0),
        });
      },

      setKg: (key, kg) => {
        set({
          items: get()
            .items.map((item) =>
              item.key === key
                ? { ...item, kg: Math.max(Math.round((Number(kg) || 0) * 1000) / 1000, 0) }
                : item
            )
            .filter((item) => item.kg > 0),
        });
      },

      remove: (key) => set({ items: get().items.filter((item) => item.key !== key) }),
      clear: () => set({ items: [], lastAdded: null }),
      clearLastAdded: () => set({ lastAdded: null }),
    }),
    {
      name: 'poroto-cart-v1',
      partialize: (state) => ({ items: state.items }),
    }
  )
);

export function itemSubtotal(item) {
  if (item.type === 'bulk') return Math.round((Number(item.pricePerKg) || 0) * (Number(item.kg) || 0));
  return Math.round((Number(item.unitPrice) || 0) * (Number(item.quantity) || 0));
}

export function cartSubtotal(items = []) {
  return items.reduce((total, item) => total + itemSubtotal(item), 0);
}

export function cartCount(items = []) {
  return items.reduce((total, item) => total + (item.type === 'bulk' ? 1 : item.quantity), 0);
}

export function cartWeight(items = []) {
  return items.reduce((total, item) => {
    if (item.type === 'bulk') return total + (Number(item.kg) || 0);
    return total + (Number(item.weightKg) || 0) * (Number(item.quantity) || 0);
  }, 0);
}

export function cartPayload(items = []) {
  return items.map((item) => ({
    productId: item.productId,
    optionId: item.optionId || undefined,
    quantity: item.type === 'unit' ? item.quantity : undefined,
    kg: item.type === 'bulk' ? item.kg : undefined,
  }));
}
