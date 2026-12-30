'use client';

import { useEffect, useState } from 'react';
import { Alert, PageHeader, Spinner, Field } from '@/components/admin/ui';
import ThemeEditor, { validateThemeColors } from '@/components/admin/theme-editor';
import { apiFetch } from '@/lib/api';
import { normalizeProductDisplay } from '@/lib/product-display';

function buildThemeForm(data) {
  return {
    logoHeight: 48,
    ...(data || {}),
    productDisplay: normalizeProductDisplay(data?.productDisplay),
  };
}

const BUENOS_AIRES_CITIES = [
  'La Plata',
  'Mar del Plata',
  'Bahía Blanca',
  'San Pedro',
  'Tandil',
  'Olavarría',
  'Azul',
  'Necochea',
  'Balcarce',
  'Lobería',
  'Benito Juárez',
  'Balneario',
  'Dolores',
  'Chascomús',
  'Lezama',
  'Pila',
  'General Belgrano',
  'Campana',
  'Zárate',
  'Exaltación de la Cruz',
  'Luján',
  'Mercedes',
  'Suipacha',
  'General Rodríguez',
  'Lobos',
  'Marcos Paz',
  'Las Flores',
  'Chivilcoy',
  'Alberti',
  'Bragado',
  '9 de Julio',
  'Carlos Tejedor',
  'Pehuajó',
  'Rivadavia',
  'Veinticinco de Mayo',
  'Lincoln',
  'Chacabuco',
  'Junín',
  'Rojas',
  'Pergamino',
  'Salto',
  'Arrecifes',
  'Carmen de Areco',
  'San Andrés de Giles',
  'San Antonio de Areco',
  'Capitán Sarmiento',
];

const UNIQUE_CITIES = [...new Set(BUENOS_AIRES_CITIES.map((c) => c.trim()))].sort();

const SITE_SECTIONS = [
  ['business', 'Datos del negocio'],
  ['shipping', 'Envíos'],
  ['payments', 'Pagos'],
  ['checkout', 'Checkout'],
  ['announcements', 'Anuncios'],
  ['bulk', 'Fraccionado'],
  ['emails', 'Emails transaccionales'],
  ['seo', 'SEO'],
  ['maintenance', 'Mantenimiento'],
  ['whatsapp', 'WhatsApp'],
  ['globalTexts', 'Textos globales'],
];

function toNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function toBool(value) {
  return value === true || value === 'true' || value === 'on';
}

// ── Sub-components para cada sección ──
function BusinessSection({ value, onChange }) {
  const b = value || {};
  const hours = Array.isArray(b.hours) ? b.hours : [{ day: '', open: '', close: '', closed: false }];
  const s = b.socials || {};

  return (
    <section className="surface-card p-5 space-y-4">
      <h2 className="text-lg font-extrabold">Datos del negocio</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Nombre del negocio" required hint="Se muestra en la tienda y facturas">
          <input
            className="field-input"
            value={b.name || ''}
            onChange={(e) => onChange({ ...b, name: e.target.value })}
          />
        </Field>
        <Field label="Nombre legal" hint="Razón social para facturación">
          <input
            className="field-input"
            value={b.legalName || ''}
            onChange={(e) => onChange({ ...b, legalName: e.target.value })}
          />
        </Field>
        <Field label="CUIT" hint="Ej: 30-12345678-9">
          <input
            className="field-input"
            value={b.cuit || ''}
            onChange={(e) => onChange({ ...b, cuit: e.target.value })}
          />
        </Field>
        <Field label="Email" required type="email">
          <input
            className="field-input"
            value={b.email || ''}
            onChange={(e) => onChange({ ...b, email: e.target.value })}
          />
        </Field>
        <Field
          label="Email para avisos de nuevos pedidos"
          type="email"
          hint="Ahí llega el aviso cuando entra un pedido. Si queda vacío, se envía a la casilla de Gmail configurada para mandar mails."
        >
          <input
            className="field-input"
            type="email"
            value={b.orderNotificationEmail || ''}
            onChange={(e) => onChange({ ...b, orderNotificationEmail: e.target.value })}
          />
        </Field>
        <Field label="Teléfono">
          <input
            className="field-input"
            value={b.phone || ''}
            onChange={(e) => onChange({ ...b, phone: e.target.value })}
          />
        </Field>
        <Field label="WhatsApp" hint="Número con código de país, ej: 5491155555555">
          <input
            className="field-input"
            value={b.whatsapp || ''}
            onChange={(e) => onChange({ ...b, whatsapp: e.target.value })}
          />
        </Field>
        <Field label="Dirección">
          <input
            className="field-input"
            value={b.address || ''}
            onChange={(e) => onChange({ ...b, address: e.target.value })}
          />
        </Field>
        <Field label="Ciudad">
          <input
            className="field-input"
            value={b.city || ''}
            onChange={(e) => onChange({ ...b, city: e.target.value })}
          />
        </Field>
        <Field label="Provincia">
          <input
            className="field-input"
            value={b.province || ''}
            onChange={(e) => onChange({ ...b, province: e.target.value })}
          />
        </Field>
        <Field label="Código postal">
          <input
            className="field-input"
            value={b.postalCode || ''}
            onChange={(e) => onChange({ ...b, postalCode: e.target.value })}
          />
        </Field>
        <Field label="Latitud" type="number" step="any">
          <input
            className="field-input"
            type="number"
            step="any"
            value={b.lat ?? ''}
            onChange={(e) => onChange({ ...b, lat: toNumber(e.target.value) })}
          />
        </Field>
        <Field label="Longitud" type="number" step="any">
          <input
            className="field-input"
            type="number"
            step="any"
            value={b.lng ?? ''}
            onChange={(e) => onChange({ ...b, lng: toNumber(e.target.value) })}
          />
        </Field>
      </div>

      <div>
        <h3 className="text-sm font-bold text-text mt-4 mb-2">Horarios de atención</h3>
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="col-span-3">
            <p className="text-xs text-muted">Configurá los días y horarios de apertura del local.</p>
          </div>
          {hours.map((h, i) => (
            <div key={i} className="grid gap-2 sm:grid-cols-3 items-end">
              <input
                className="field-input"
                placeholder="Día"
                value={h.day || ''}
                onChange={(e) =>
                  onChange({
                    ...b,
                    hours: b.hours.map((hh, idx) => (idx === i ? { ...hh, day: e.target.value } : hh)),
                  })
                }
              />
              <input
                className="field-input"
                placeholder="Abre"
                type="time"
                value={h.open || ''}
                onChange={(e) =>
                  onChange({
                    ...b,
                    hours: b.hours.map((hh, idx) => (idx === i ? { ...hh, open: e.target.value } : hh)),
                  })
                }
              />
              <input
                className="field-input"
                placeholder="Cierra"
                type="time"
                value={h.close || ''}
                onChange={(e) =>
                  onChange({
                    ...b,
                    hours: b.hours.map((hh, idx) => (idx === i ? { ...hh, close: e.target.value } : hh)),
                  })
                }
              />
            </div>
          ))}
          <button
            type="button"
            className="btn-outline text-xs py-2"
            onClick={() =>
              onChange({
                ...b,
                hours: [...hours, { day: '', open: '', close: '', closed: false }],
              })
            }
          >
            + Agregar día
          </button>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-bold text-text mt-4 mb-2">Redes sociales</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Instagram">
            <input
              className="field-input"
              value={s.instagram || ''}
              onChange={(e) =>
                onChange({ ...b, socials: { ...s, instagram: e.target.value } })
              }
            />
          </Field>
          <Field label="Facebook">
            <input
              className="field-input"
              value={s.facebook || ''}
              onChange={(e) =>
                onChange({ ...b, socials: { ...s, facebook: e.target.value } })
              }
            />
          </Field>
          <Field label="TikTok">
            <input
              className="field-input"
              value={s.tiktok || ''}
              onChange={(e) =>
                onChange({ ...b, socials: { ...s, tiktok: e.target.value } })
              }
            />
          </Field>
          <Field label="YouTube">
            <input
              className="field-input"
              value={s.youtube || ''}
              onChange={(e) =>
                onChange({ ...b, socials: { ...s, youtube: e.target.value } })
              }
            />
          </Field>
        </div>
      </div>
    </section>
  );
}

function ShippingSection({ value, onChange }) {
  const s = value || {};
  const tiers = Array.isArray(s.tiers) ? s.tiers : [{ fromKm: 0, toKm: 5, price: 0 }];
  const zones = Array.isArray(s.zones) ? s.zones : [];
  const [customCity, setCustomCity] = useState({ name: '', price: 0 });
  const [selectedCity, setSelectedCity] = useState('');
  const configuredCities = (zones || []).filter((z) => z.name && z.price > 0);

  return (
    <section className="surface-card p-5 space-y-4">
      <h2 className="text-lg font-extrabold">Envíos</h2>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Habilitar retiro en local">
          <input
            type="checkbox"
            checked={toBool(s.pickupEnabled)}
            onChange={(e) => onChange({ ...s, pickupEnabled: e.target.checked })}
            className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
          />
        </Field>
        <Field label="Habilitar entrega a domicilio">
          <input
            type="checkbox"
            checked={toBool(s.deliveryEnabled)}
            onChange={(e) => onChange({ ...s, deliveryEnabled: e.target.checked })}
            className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
          />
        </Field>
        <Field label="Radio de envío gratis (km)">
          <input
            className="field-input"
            type="number"
            step="any"
            value={s.freeRadiusKm ?? ''}
            onChange={(e) => onChange({ ...s, freeRadiusKm: toNumber(e.target.value) })}
          />
        </Field>
        <Field label="Distancia máxima de cobertura (km)">
          <input
            className="field-input"
            type="number"
            step="any"
            value={s.maxDistanceKm ?? ''}
            onChange={(e) => onChange({ ...s, maxDistanceKm: toNumber(e.target.value) })}
          />
        </Field>
        <Field label="Costo base de envío ($)">
          <input
            className="field-input"
            type="number"
            step="any"
            value={s.baseFee ?? ''}
            onChange={(e) => onChange({ ...s, baseFee: toNumber(e.target.value) })}
          />
        </Field>
        <Field label="Valor por kilómetro ($/km)">
          <input
            className="field-input"
            type="number"
            step="any"
            value={s.pricePerKm ?? ''}
            onChange={(e) => onChange({ ...s, pricePerKm: toNumber(e.target.value) })}
          />
        </Field>
        <Field label="Recargo por kg ($/kg)">
          <input
            className="field-input"
            type="number"
            step="any"
            value={s.weightSurchargePerKg ?? ''}
            onChange={(e) => onChange({ ...s, weightSurchargePerKg: toNumber(e.target.value) })}
          />
        </Field>
        <Field label="Envío gratis a partir de ($)">
          <input
            className="field-input"
            type="number"
            step="any"
            value={s.freeShippingMin ?? ''}
            onChange={(e) => onChange({ ...s, freeShippingMin: toNumber(e.target.value) })}
          />
        </Field>
        <Field label="Texto de entrega estimada">
          <input
            className="field-input"
            value={s.estimatedDeliveryText || ''}
            onChange={(e) => onChange({ ...s, estimatedDeliveryText: e.target.value })}
          />
        </Field>
        <Field label="Mensaje si no hay cobertura">
          <input
            className="field-input"
            value={s.outOfCoverageMessage || ''}
            onChange={(e) => onChange({ ...s, outOfCoverageMessage: e.target.value })}
          />
        </Field>
        <Field label="Latitud de origen (local)">
          <input
            className="field-input"
            type="number"
            step="any"
            value={s.originLat ?? ''}
            onChange={(e) => onChange({ ...s, originLat: toNumber(e.target.value) })}
          />
        </Field>
        <Field label="Longitud de origen (local)">
          <input
            className="field-input"
            type="number"
            step="any"
            value={s.originLng ?? ''}
            onChange={(e) => onChange({ ...s, originLng: toNumber(e.target.value) })}
          />
        </Field>
      </div>

      <div>
        <h3 className="text-sm font-bold text-text mt-4 mb-2">Tarifas de envío por distancia</h3>
        <p className="text-xs text-muted mb-3">
          Configurá cuánto cobrar según la distancia desde el local. Ejemplo: 0-1 km = $1500, 1-3 km = $2500, 3-5 km = $4000.
        </p>
        <div className="overflow-x-auto border border-border rounded-base">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface">
                <th className="px-4 py-2 font-semibold text-muted">Desde (km)</th>
                <th className="px-4 py-2 font-semibold text-muted">Hasta (km)</th>
                <th className="px-4 py-2 font-semibold text-muted">Precio ($)</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {tiers.map((t, i) => (
                <tr key={i} className="group">
                  <td className="px-4 py-3">
                    <input
                      className="field-input w-full"
                      type="number"
                      step="any"
                      placeholder="0"
                      value={t.fromKm ?? ''}
                      onChange={(e) =>
                        onChange({
                          ...s,
                          useTiers: true,
                          tiers: s.tiers.map((tt, idx) =>
                            idx === i ? { ...tt, fromKm: toNumber(e.target.value) } : tt
                          ),
                        })
                      }
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      className="field-input w-full"
                      type="number"
                      step="any"
                      placeholder="1"
                      value={t.toKm ?? ''}
                      onChange={(e) =>
                        onChange({
                          ...s,
                          useTiers: true,
                          tiers: s.tiers.map((tt, idx) =>
                            idx === i ? { ...tt, toKm: toNumber(e.target.value) } : tt
                          ),
                        })
                      }
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      className="field-input w-full"
                      type="number"
                      step="any"
                      placeholder="0"
                      value={t.price ?? ''}
                      onChange={(e) =>
                        onChange({
                          ...s,
                          useTiers: true,
                          tiers: s.tiers.map((tt, idx) =>
                            idx === i ? { ...tt, price: toNumber(e.target.value) } : tt
                          ),
                        })
                      }
                    />
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...s,
                          tiers: s.tiers.filter((_, idx) => idx !== i),
                        })
                      }
                      className="text-error hover:bg-error/5 rounded px-2 py-1"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() =>
              onChange({
                ...s,
                useTiers: true,
                tiers: [...tiers, { fromKm: 0, toKm: 1, price: 0 }],
              })
            }
            className="btn-outline text-xs px-3 py-1.5"
          >
            + Agregar tramo
          </button>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-bold text-text mt-4 mb-2">Ciudades de la Provincia de Buenos Aires</h3>
        <p className="text-xs text-muted mb-3">
          Seleccioná una ciudad y asignale un precio de envío fijo. Si dejás el precio en 0 o vacío, se usa el cálculo por distancia.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="field-label">Seleccionar ciudad</label>
            <select
              className="field-input"
              value={selectedCity || ''}
              onChange={(e) => setSelectedCity(e.target.value)}
            >
              <option value="">-- Elegir una ciudad --</option>
              {UNIQUE_CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
          {selectedCity ? (
            <div>
              <label className="field-label">Precio de envío para {selectedCity} ($)</label>
              <input
                className="field-input"
                type="number"
                step="any"
                placeholder="0"
                value={(zones || []).find((z) => z.name === selectedCity)?.price ?? ''}
                onChange={(e) => {
                  const price = Number(e.target.value) || 0;
                  const existingIndex = (zones || []).findIndex((z) => z.name === selectedCity);
                  const updated = [...(zones || [])];
                  if (existingIndex >= 0) {
                    updated[existingIndex] = { name: selectedCity, price };
                  } else {
                    updated.push({ name: selectedCity, price });
                  }
                  onChange({ ...s, zones: updated });
                }}
              />
            </div>
          ) : null}
        </div>

        {configuredCities.length > 0 && (
          <div className="mt-4 border-t border-border pt-4">
            <h4 className="text-xs font-bold uppercase tracking-wide text-muted">Ciudades configuradas</h4>
            <div className="grid gap-2 sm:grid-cols-3 mt-3">
              {configuredCities.map((zone) => (
                <div key={zone.name} className="border border-border rounded-base p-3">
                  <p className="text-sm font-semibold text-text">{zone.name}</p>
                  <p className="text-xs text-muted">${Number(zone.price || 0).toLocaleString('es-AR')}</p>
                  <button
                    type="button"
                    onClick={() => {
                      onChange({
                        ...s,
                        zones: (zones || []).filter((z) => z.name !== zone.name),
                      });
                      if (selectedCity === zone.name) setSelectedCity(null);
                    }}
                    className="mt-2 text-error text-xs hover:bg-error/5 rounded px-2 py-1"
                  >
                    Eliminar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4">
          <h4 className="text-xs font-bold uppercase tracking-wide text-muted">Ciudad personalizada</h4>
          <div className="grid gap-2 sm:grid-cols-3">
            <div>
              <label className="field-label">Nombre de la ciudad</label>
              <input
                className="field-input"
                placeholder="Ej: Mi ciudad"
                value={customCity.name}
                onChange={(e) => setCustomCity({ ...customCity, name: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label">Precio de envío ($)</label>
              <input
                className="field-input"
                type="number"
                step="any"
                value={customCity.price}
                onChange={(e) => setCustomCity({ ...customCity, price: Number(e.target.value) || 0 })}
              />
            </div>
            <div>
              <button
                type="button"
                onClick={() => {
                  if (!customCity.name) return;
                  onChange({
                    ...s,
                    zones: [...(zones || []), { name: customCity.name, price: customCity.price }],
                  });
                  setCustomCity({ name: '', price: 0 });
                }}
                className="btn-outline text-xs px-3 py-1.5"
              >
                Agregar
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PaymentsSection({ value, onChange }) {
  const p = value || {};
  const bank = p.bank || {};

  return (
    <section className="surface-card p-5 space-y-4">
      <h2 className="text-lg font-extrabold">Medios de pago</h2>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Habilitar Mercado Pago">
          <input
            type="checkbox"
            checked={toBool(p.mercadopagoEnabled)}
            onChange={(e) => onChange({ ...p, mercadopagoEnabled: e.target.checked })}
            className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
          />
        </Field>
        <Field label="Habilitar transferencia bancaria">
          <input
            type="checkbox"
            checked={toBool(p.transferEnabled)}
            onChange={(e) => onChange({ ...p, transferEnabled: e.target.checked })}
            className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
          />
        </Field>
        <Field label="Descuento por transferencia (%)">
          <input
            className="field-input"
            type="number"
            step="any"
            value={p.transferDiscountPercent ?? ''}
            onChange={(e) => onChange({ ...p, transferDiscountPercent: toNumber(e.target.value) })}
          />
        </Field>
        <Field label="Aplicar descuento transferencia al envío">
          <input
            type="checkbox"
            checked={toBool(p.transferDiscountAppliesToShipping)}
            onChange={(e) => onChange({ ...p, transferDiscountAppliesToShipping: e.target.checked })}
            className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
          />
        </Field>
        <Field label="Habilitar efectivo al retirar">
          <input
            type="checkbox"
            checked={toBool(p.cashEnabled)}
            onChange={(e) => onChange({ ...p, cashEnabled: e.target.checked })}
            className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
          />
        </Field>
        <Field label="Efectivo sólo para retiro en local">
          <input
            type="checkbox"
            checked={toBool(p.cashOnlyPickup)}
            onChange={(e) => onChange({ ...p, cashOnlyPickup: e.target.checked })}
            className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
          />
        </Field>
        <Field label="Horas de reserva para efectivo">
          <input
            className="field-input"
            type="number"
            value={p.cashReservationHours ?? ''}
            onChange={(e) => onChange({ ...p, cashReservationHours: toNumber(e.target.value) })}
          />
        </Field>
      </div>

      <div>
        <h3 className="text-sm font-bold text-text mt-4 mb-2">Datos bancarios para transferencia</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Banco">
            <input
              className="field-input"
              value={bank.bankName || ''}
              onChange={(e) => onChange({ ...p, bank: { ...bank, bankName: e.target.value } })}
            />
          </Field>
          <Field label="Titular de la cuenta">
            <input
              className="field-input"
              value={bank.accountHolder || ''}
              onChange={(e) => onChange({ ...p, bank: { ...bank, accountHolder: e.target.value } })}
            />
          </Field>
          <Field label="CBU">
            <input
              className="field-input"
              value={bank.cbu || ''}
              onChange={(e) => onChange({ ...p, bank: { ...bank, cbu: e.target.value } })}
            />
          </Field>
          <Field label="Alias">
            <input
              className="field-input"
              value={bank.alias || ''}
              onChange={(e) => onChange({ ...p, bank: { ...bank, alias: e.target.value } })}
            />
          </Field>
          <Field label="CUIT">
            <input
              className="field-input"
              value={bank.cuit || ''}
              onChange={(e) => onChange({ ...p, bank: { ...bank, cuit: e.target.value } })}
            />
          </Field>
        </div>
      </div>

      <Field label="Instrucciones para transferencia" hint="Texto que se muestra al cliente al elegir transferencia">
        <textarea
          className="field-input"
          rows="3"
          value={p.transferInstructions || ''}
          onChange={(e) => onChange({ ...p, transferInstructions: e.target.value })}
        />
      </Field>
    </section>
  );
}

function BulkSection({ value, onChange }) {
  const b = value || {};

  return (
    <section className="surface-card p-5 space-y-4">
      <h2 className="text-lg font-extrabold">Venta fraccionada (por kg o monto)</h2>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Permitir venta por peso">
          <input
            type="checkbox"
            checked={toBool(b.allowByWeight)}
            onChange={(e) => onChange({ ...b, allowByWeight: e.target.checked })}
            className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
          />
        </Field>
        <Field label="Permitir venta por monto">
          <input
            type="checkbox"
            checked={toBool(b.allowByAmount)}
            onChange={(e) => onChange({ ...b, allowByAmount: e.target.checked })}
            className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
          />
        </Field>
        <Field label="Mínimo de kg por compra">
          <input
            className="field-input"
            type="number"
            step="any"
            value={b.minKg ?? ''}
            onChange={(e) => onChange({ ...b, minKg: toNumber(e.target.value) })}
          />
        </Field>
        <Field label="Paso de kg (ej: 0.5)">
          <input
            className="field-input"
            type="number"
            step="any"
            value={b.stepKg ?? ''}
            onChange={(e) => onChange({ ...b, stepKg: toNumber(e.target.value) })}
          />
        </Field>
        <Field label="Mínimo de monto ($)">
          <input
            className="field-input"
            type="number"
            step="any"
            value={b.minAmount ?? ''}
            onChange={(e) => onChange({ ...b, minAmount: toNumber(e.target.value) })}
          />
        </Field>
        <Field label="Paso de monto ($)">
          <input
            className="field-input"
            type="number"
            step="any"
            value={b.stepAmount ?? ''}
            onChange={(e) => onChange({ ...b, stepAmount: toNumber(e.target.value) })}
          />
        </Field>
        <Field label="Redondeo en gramos">
          <input
            className="field-input"
            type="number"
            value={b.roundingGrams ?? ''}
            onChange={(e) => onChange({ ...b, roundingGrams: toNumber(e.target.value) })}
          />
        </Field>
      </div>
    </section>
  );
}

function EmailsSection({ value, onChange }) {
  const emails = Array.isArray(value) ? value : [];

  return (
    <section className="surface-card p-5 space-y-4">
      <h2 className="text-lg font-extrabold">Plantillas de email</h2>
      <p className="text-xs text-muted">
        Usá placeholders como orderNumber, customerName, total y status entre llaves dobles.
      </p>
      <div className="space-y-3">
        {emails.map((email, i) => (
          <div key={email.key || i} className="border border-border rounded-base p-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <Field label="Clave (key)">
                <input
                  className="field-input font-mono text-xs"
                  value={email.key || ''}
                  onChange={(e) =>
                    onChange(
                      emails.map((em, idx) => (idx === i ? { ...em, key: e.target.value } : em))
                    )
                  }
                />
              </Field>
              <Field label="Activo">
                <input
                  type="checkbox"
                  checked={toBool(email.isActive)}
                  onChange={(e) =>
                    onChange(
                      emails.map((em, idx) => (idx === i ? { ...em, isActive: e.target.checked } : em))
                    )
                  }
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                />
              </Field>
            </div>
            <Field label="Asunto">
              <input
                className="field-input"
                value={email.subject || ''}
                onChange={(e) =>
                  onChange(
                    emails.map((em, idx) => (idx === i ? { ...em, subject: e.target.value } : em))
                  )
                }
              />
            </Field>
            <Field label="Cuerpo del mensaje">
              <textarea
                className="field-input"
                rows="3"
                value={email.body || ''}
                onChange={(e) =>
                  onChange(
                    emails.map((em, idx) => (idx === i ? { ...em, body: e.target.value } : em))
                  )
                }
              />
            </Field>
          </div>
        ))}
        <button
          type="button"
          className="btn-outline text-xs py-2"
          onClick={() =>
            onChange([...emails, { key: '', subject: '', body: '', isActive: true }])
          }
        >
          + Agregar plantilla
        </button>
      </div>
    </section>
  );
}

function SeoSection({ value, onChange }) {
  const s = value || {};

  return (
    <section className="surface-card p-5 space-y-4">
      <h2 className="text-lg font-extrabold">SEO</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Título por defecto">
          <input
            className="field-input"
            value={s.defaultTitle || ''}
            onChange={(e) => onChange({ ...s, defaultTitle: e.target.value })}
          />
        </Field>
        <Field label="Plantilla de título">
          <input
            className="field-input"
            value={s.titleTemplate || ''}
            onChange={(e) => onChange({ ...s, titleTemplate: e.target.value })}
          />
        </Field>
        <Field label="Descripción por defecto">
          <textarea
            className="field-input"
            rows="3"
            value={s.defaultDescription || ''}
            onChange={(e) => onChange({ ...s, defaultDescription: e.target.value })}
          />
        </Field>
        <Field
          label="ID de Google Analytics 4"
          hint="En GA4: Administrar → Flujos de datos → ID de medición (G-XXXXXXXXXX). Se envían páginas vistas, producto, carrito, checkout y compras."
        >
          <input
            className="field-input font-mono text-xs"
            value={s.ga4Id || ''}
            onChange={(e) => onChange({ ...s, ga4Id: e.target.value.trim() })}
            placeholder="G-XXXXXXXXXX"
            autoComplete="off"
            spellCheck={false}
          />
        </Field>
        <Field
          label="Verificación de Search Console"
          hint="Código de verificación HTML (solo el valor de content)."
        >
          <input
            className="field-input"
            value={s.searchConsoleVerification || ''}
            onChange={(e) => onChange({ ...s, searchConsoleVerification: e.target.value.trim() })}
            autoComplete="off"
            spellCheck={false}
          />
        </Field>
        <Field
          label="ID de Meta Pixel"
          hint="En Meta Events Manager: Origen de datos → ID del píxel (solo números). Envía PageView, ViewContent, AddToCart, InitiateCheckout y Purchase."
        >
          <input
            className="field-input font-mono text-xs"
            value={s.metaPixelId || ''}
            onChange={(e) => onChange({ ...s, metaPixelId: e.target.value.trim() })}
            placeholder="123456789012345"
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
          />
        </Field>
        <Field label="Robots extra">
          <input
            className="field-input"
            value={s.robotsExtra || ''}
            onChange={(e) => onChange({ ...s, robotsExtra: e.target.value })}
          />
        </Field>
        <Field label>
          Rutas excluidas del sitemap (separadas por coma)
        </Field>
        <input
          className="field-input font-mono text-xs uppercase"
          value={Array.isArray(s.sitemapExcludedPaths) ? s.sitemapExcludedPaths.join(', ') : ''}
          onChange={(e) =>
            onChange({
              ...s,
              sitemapExcludedPaths: e.target.value.split(',').map((c) => c.trim()).filter(Boolean),
            })
          }
        />
      </div>
    </section>
  );
}

function MaintenanceSection({ value, onChange }) {
  const m = value || {};

  return (
    <section className="surface-card p-5 space-y-4">
      <h2 className="text-lg font-extrabold">Modo mantenimiento</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Activar mantenimiento">
          <input
            type="checkbox"
            checked={toBool(m.enabled)}
            onChange={(e) => onChange({ ...m, enabled: e.target.checked })}
            className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
          />
        </Field>
        <Field label="Mensaje de mantenimiento">
          <input
            className="field-input"
            value={m.message || ''}
            onChange={(e) => onChange({ ...m, message: e.target.value })}
          />
        </Field>
      </div>
    </section>
  );
}

function CheckoutSection({ value, onChange }) {
  const c = value || {};
  const mode = c.mode === 'whatsapp' ? 'whatsapp' : 'online';

  return (
    <section className="surface-card p-5 space-y-4">
      <div>
        <h2 className="text-lg font-extrabold">Tipo de checkout</h2>
        <p className="mt-1 text-sm leading-6 text-muted">
          Elegí cómo querés recibir los pedidos de la tienda.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label
          className={`cursor-pointer rounded-base border p-4 text-sm transition ${
            mode === 'online' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'
          }`}
        >
          <input
            type="radio"
            name="checkout-mode"
            value="online"
            checked={mode === 'online'}
            onChange={() => onChange({ ...c, mode: 'online' })}
            className="mr-2"
          />
          <strong>Checkout clásico</strong>
          <p className="mt-1 text-xs leading-5 text-muted">
            El cliente completa el pedido y paga en la web con Mercado Pago, transferencia o
            efectivo. El pedido queda guardado en el panel.
          </p>
        </label>

        <label
          className={`cursor-pointer rounded-base border p-4 text-sm transition ${
            mode === 'whatsapp' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'
          }`}
        >
          <input
            type="radio"
            name="checkout-mode"
            value="whatsapp"
            checked={mode === 'whatsapp'}
            onChange={() => onChange({ ...c, mode: 'whatsapp' })}
            className="mr-2"
          />
          <strong>Checkout por WhatsApp</strong>
          <p className="mt-1 text-xs leading-5 text-muted">
            El cliente completa el carrito y se abre WhatsApp con el resumen del pedido. No se
            procesa ningún pago en la web: lo coordinás directamente con el cliente.
          </p>
        </label>
      </div>

      {mode === 'whatsapp' ? (
        <>
          <div className="rounded-base border border-primary/30 bg-primary/5 p-4 text-xs leading-5 text-text">
            En este modo los pedidos no se guardan en el panel. Llegan al WhatsApp configurado en
            la sección <strong>WhatsApp</strong>. Verificá que el número tenga código de país.
            <br />
            Tip: revisá los banners de la barra superior en <strong>Contenido → Banners</strong>{' '}
            para no anunciar medios de pago que no están disponibles.
          </div>
          <Field
            label="Mensaje inicial del pedido"
            hint="Opcional. Se agrega al comienzo del mensaje que recibe el comercio."
          >
            <textarea
              className="field-input min-h-24"
              value={c.whatsappMessage || ''}
              onChange={(e) => onChange({ ...c, whatsappMessage: e.target.value })}
              maxLength={1000}
              placeholder="Hola, quiero confirmar este pedido desde la web:"
            />
          </Field>
        </>
      ) : null}
    </section>
  );
}

function WhatsappSection({ value, onChange }) {
  const w = value || {};

  return (
    <section className="surface-card p-5 space-y-4">
      <h2 className="text-lg font-extrabold">WhatsApp</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Habilitar botón de WhatsApp">
          <input
            type="checkbox"
            checked={toBool(w.enabled)}
            onChange={(e) => onChange({ ...w, enabled: e.target.checked })}
            className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
          />
        </Field>
        <Field label="Número de WhatsApp" hint="Con código de país, ej: 5491155555555">
          <input
            className="field-input"
            value={w.number || ''}
            onChange={(e) => onChange({ ...w, number: e.target.value })}
          />
        </Field>
        <Field label="Mensaje predeterminado">
          <input
            className="field-input"
            value={w.message || ''}
            onChange={(e) => onChange({ ...w, message: e.target.value })}
          />
        </Field>
      </div>
    </section>
  );
}

function AnnouncementsSection({ value, onChange }) {
  const items = Array.isArray(value) ? value : [];

  const add = () => onChange([...items, { text: '', link: '', duration: 4, isActive: true }]);
  const remove = (index) => onChange(items.filter((_, i) => i !== index));
  const update = (index, patch) =>
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  const move = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <section className="surface-card p-5 space-y-4">
      <div>
        <h2 className="text-lg font-extrabold">Anuncios de la barra superior</h2>
        <p className="mt-1 text-sm leading-6 text-muted">
          Frases que rotan automáticamente en la franja naranja del comienzo de la tienda. Se
          suman a los banners cargados en <strong>Contenido → Banners</strong> con la posición
          “Barra superior (anuncios)”. Los anuncios que mencionen transferencia se ocultan cuando
          el checkout está en modo WhatsApp.
        </p>
      </div>

      {items.length ? (
        <div className="space-y-3">
          {items.map((item, index) => (
            <div key={index} className="rounded-base border border-border p-3">
              <div className="grid gap-3 sm:grid-cols-[1fr_10rem]">
                <Field label={`Frase ${index + 1}`} hint="Máximo 160 caracteres.">
                  <input
                    className="field-input"
                    value={item.text || ''}
                    maxLength={160}
                    placeholder="Ej: Envíos sin cargo en la zona"
                    onChange={(event) => update(index, { text: event.target.value })}
                  />
                </Field>
                <Field label="Duración (seg)">
                  <input
                    className="field-input"
                    type="number"
                    min="1"
                    max="60"
                    value={item.duration ?? 4}
                    onChange={(event) =>
                      update(index, { duration: toNumber(event.target.value, 4) })
                    }
                  />
                </Field>
              </div>

              <div className="mt-3 grid items-end gap-3 sm:grid-cols-[1fr_auto]">
                <Field label="Link (opcional)" hint="Ej: /productos o /como-comprar">
                  <input
                    className="field-input"
                    value={item.link || ''}
                    maxLength={300}
                    onChange={(event) => update(index, { link: event.target.value })}
                  />
                </Field>
                <label className="inline-flex items-center gap-2 pb-2.5 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={item.isActive !== false}
                    onChange={(event) => update(index, { isActive: event.target.checked })}
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                  />
                  Activa
                </label>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    className="btn-outline px-2.5 py-1 text-xs disabled:opacity-40"
                    aria-label="Subir frase"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === items.length - 1}
                    className="btn-outline px-2.5 py-1 text-xs disabled:opacity-40"
                    aria-label="Bajar frase"
                  >
                    ↓
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="rounded px-2 py-1 text-error hover:bg-error/5"
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-base border border-dashed border-border p-4 text-sm text-muted">
          Todavía no agregaste frases propias. Mientras tanto se muestran los banners de la barra
          superior.
        </p>
      )}

      <div className="flex justify-end">
        <button type="button" onClick={add} className="btn-outline px-3 py-1.5 text-xs">
          + Agregar frase
        </button>
      </div>
    </section>
  );
}

function GlobalTextsSection({ value, onChange }) {
  const g = value || {};

  return (
    <section className="surface-card p-5 space-y-4">
      <h2 className="text-lg font-extrabold">Textos globales de la tienda</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Texto envío gratis">
          <input
            className="field-input"
            value={g.freeShipping || ''}
            onChange={(e) => onChange({ ...g, freeShipping: e.target.value })}
          />
        </Field>
        <Field
          label="Texto descuento transferencia"
          hint="Se usa como respaldo si no hay banners activos en la barra superior (Contenido > Banners)."
        >
          <input
            className="field-input"
            value={g.transferDiscount || ''}
            onChange={(e) => onChange({ ...g, transferDiscount: e.target.value })}
          />
        </Field>
        <Field
          label="Texto checkout WhatsApp"
          hint="Anuncio de respaldo cuando el checkout está en modo WhatsApp."
        >
          <input
            className="field-input"
            value={g.whatsappCheckout || ''}
            onChange={(e) => onChange({ ...g, whatsappCheckout: e.target.value })}
            placeholder="Pedidos por WhatsApp · Coordinamos pago y entrega"
          />
        </Field>
        <Field label="Texto agregar al carrito">
          <input
            className="field-input"
            value={g.addToCart || ''}
            onChange={(e) => onChange({ ...g, addToCart: e.target.value })}
          />
        </Field>
        <Field label="Texto sin stock">
          <input
            className="field-input"
            value={g.outOfStock || ''}
            onChange={(e) => onChange({ ...g, outOfStock: e.target.value })}
          />
        </Field>
      </div>
    </section>
  );
}

const SECTION_COMPONENTS = {
  business: BusinessSection,
  shipping: ShippingSection,
  payments: PaymentsSection,
  checkout: CheckoutSection,
  announcements: AnnouncementsSection,
  bulk: BulkSection,
  emails: EmailsSection,
  seo: SeoSection,
  maintenance: MaintenanceSection,
  whatsapp: WhatsappSection,
  globalTexts: GlobalTextsSection,
};

export default function AdminSettingsPage() {
  const [mainTab, setMainTab] = useState('site');
  const [siteTab, setSiteTab] = useState('business');
  const [site, setSite] = useState(null);
  const [theme, setTheme] = useState(null);
  const [siteForm, setSiteForm] = useState({});
  const [themeForm, setThemeForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (tab === 'theme' || tab === 'apariencia') setMainTab('theme');
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch('/api/admin/settings/site'),
      apiFetch('/api/admin/settings/theme'),
    ])
      .then(([siteData, themeData]) => {
        if (!active) return;
        setSite(siteData);
        setTheme(themeData);
        setSiteForm(siteData || {});
        setThemeForm(buildThemeForm(themeData));
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateSiteField = (key, updater) => {
    setSiteForm((prev) => {
      const next = { ...prev, [key]: updater(prev[key]) };
      return next;
    });
  };

  const saveSite = async () => {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const data = await apiFetch('/api/admin/settings/site', {
        method: 'PATCH',
        body: siteForm,
      });
      setSite(data);
      setNotice('Configuración guardada correctamente.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const saveTheme = async () => {
    const invalidColor = validateThemeColors(themeForm.colors || {});
    if (invalidColor) {
      setNotice('');
      setError('Hay un color con formato inválido. Usá el selector o escribí un código como #fcaf31.');
      return;
    }

    setSaving(true);
    setError('');
    setNotice('');
    try {
      const data = await apiFetch('/api/admin/settings/theme', {
        method: 'PATCH',
        body: themeForm,
      });
      const published = await apiFetch('/api/admin/settings/theme/publish', { method: 'POST' });
      setTheme(published || data);
      setThemeForm(buildThemeForm(published || data));
      setNotice('Tema guardado y publicado. Ya se ve en la tienda.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Cargando configuración..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Ajustes"
        title="Configuración"
        description="Configurá tu tienda sin necesidad de programar. Los cambios se aplican inmediatamente."
        actions={
          mainTab === 'theme' ? (
            <button type="button" onClick={saveTheme} disabled={saving} className="btn-primary">
              {saving ? 'Guardando...' : 'Guardar y publicar'}
            </button>
          ) : (
            <button type="button" onClick={saveSite} disabled={saving} className="btn-primary">
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
          )
        }
      />

      {error ? <Alert tone="error">{error}</Alert> : null}
      {notice ? <Alert tone="success">{notice}</Alert> : null}

      <div className="flex gap-1 border-b border-border">
        {[['site', 'Tienda'], ['theme', 'Apariencia']].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setMainTab(key);
              if (key === 'site') setSiteTab('business');
            }}
            className={`rounded-t-base px-4 py-2 text-sm font-semibold ${
              mainTab === key ? 'border border-border border-b-background bg-background text-primary' : 'text-muted hover:text-text'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {mainTab === 'site' ? (
        <div className="space-y-4">
          <div className="mb-4 flex flex-wrap gap-1 border-b border-border">
            <button
              key="all"
              type="button"
              onClick={() => setSiteTab('business')}
              className={`rounded-t-base px-4 py-2 text-sm font-semibold ${
                siteTab === 'business' ? 'border border-border border-b-background bg-background text-primary' : 'text-muted hover:text-text'
              }`}
            >
              Todas las secciones
            </button>
            {SITE_SECTIONS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSiteTab(key)}
                className={`rounded-t-base px-4 py-2 text-sm font-semibold ${
                  siteTab === key ? 'border border-border border-b-background bg-background text-primary' : 'text-muted hover:text-text'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {siteTab === 'business' ? (
            <div className="space-y-4">
              {SITE_SECTIONS.map(([key, label]) => {
                const Section = SECTION_COMPONENTS[key];
                return (
                  <section key={key} className="surface-card p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-extrabold">{label}</h2>
                    </div>
                    <Section
                      value={siteForm[key]}
                      onChange={(val) => updateSiteField(key, () => val)}
                    />
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              <section className="surface-card p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold">
                    {SITE_SECTIONS.find(([key]) => key === siteTab)?.[1] || siteTab}
                  </h2>
                </div>
                {(() => {
                  const Section = SECTION_COMPONENTS[siteTab];
                  return (
                    <Section
                      value={siteForm[siteTab]}
                      onChange={(val) => updateSiteField(siteTab, () => val)}
                    />
                  );
                })()}
              </section>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <section className="surface-card p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-lg font-extrabold">Apariencia de la tienda</h2>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
                  Elegí los colores con el selector y las formas de los bordes. Al guardar, los
                  cambios se publican automáticamente en la tienda.
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-surface px-3 py-1 text-xs font-semibold text-muted">
                {theme?.publishedAt
                  ? `Última publicación: ${new Date(theme.publishedAt).toLocaleString('es-AR')}`
                  : 'Todavía sin publicar'}
              </span>
            </div>
          </section>

          <ThemeEditor value={themeForm} onChange={setThemeForm} />
        </div>
      )}


    </div>
  );
}
