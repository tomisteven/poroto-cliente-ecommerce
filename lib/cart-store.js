'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

function lineKey(productId, type) {
  return `${productId}:${type}`;
}

function unitPrice(product) {
  return Number(product.onOffer ? product.offerPrice : product.price) || 0;
}

function snapshot(product, type) {
  return {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    image: product.image?.url || '',
    sku: product.sku || '',
    type,
    categoryId: product.category?.id || '',
    unitPrice: unitPrice(product),
    pricePerKg: Number(product.pricePerKg) || 0,
    weightKg: Number(product.weightKg) || 0,
    stock: Number(product.stock) || 0,
  };
}

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addUnit: (product, quantity = 1) => {
        const key = lineKey(product.id, 'unit');
        const amount = Math.max(Math.floor(Number(quantity) || 1), 1);
        const items = [...get().items];
        const existing = items.find((item) => item.key === key);

        if (existing) {
          existing.quantity = Math.min(existing.quantity + amount, product.stock || existing.quantity);
          existing.unitPrice = unitPrice(product);
          existing.stock = Number(product.stock) || existing.stock;
        } else {
          items.push({
            key,
            ...snapshot(product, 'unit'),
            quantity: Math.min(amount, Number(product.stock) || amount),
            kg: 0,
          });
        }

        set({ items });
      },

      addBulk: (product, kg) => {
        const key = lineKey(product.id, 'bulk');
        const amount = Math.max(Number(kg) || 0, 0);
        if (amount <= 0) return;
        const items = [...get().items];
        const existing = items.find((item) => item.key === key);

        if (existing) {
          existing.kg = Math.min(
            Math.round((existing.kg + amount) * 1000) / 1000,
            Number(product.stock) || existing.kg + amount
          );
          existing.pricePerKg = Number(product.pricePerKg) || existing.pricePerKg;
          existing.stock = Number(product.stock) || existing.stock;
        } else {
          items.push({
            key,
            ...snapshot(product, 'bulk'),
            quantity: 0,
            kg: Math.min(amount, Number(product.stock) || amount),
          });
        }

        set({ items });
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
      clear: () => set({ items: [] }),
    }),
    { name: 'poroto-cart-v1' }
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
    quantity: item.type === 'unit' ? item.quantity : undefined,
    kg: item.type === 'bulk' ? item.kg : undefined,
  }));
}
