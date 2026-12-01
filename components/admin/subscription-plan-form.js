'use client';

import { useEffect, useState } from 'react';
import { Alert, Field, Modal } from '@/components/admin/ui';
import { apiFetch } from '@/lib/api';
import MediaPicker from './media-picker';

const PLAN_TYPES = [
  ['esencial', 'Esencial'],
  ['completo_gato', 'Completo Gato'],
  ['completo_perro', 'Completo Perro'],
  ['multi_mascota', 'Multi-mascota'],
  ['personalizado', 'Personalizado'],
];

const SPECIES = [
  ['todos', 'Todas las especies'],
  ['perro', 'Perro'],
  ['gato', 'Gato'],
  ['otros', 'Otros'],
];

const MODALITIES = [
  ['any', 'Cualquier modalidad'],
  ['unit', 'Unidad'],
  ['kilo', 'Kilos'],
  ['amount', 'Monto'],
];

const FREQUENCIES = [1, 2, 4, 6, 8];

function emptyTemplateItem() {
  return {
    label: '',
    category: '',
    species: 'todos',
    modality: 'any',
    quantity: 1,
    minAmount: 0,
    choiceGroup: '',
    required: true,
    notes: '',
  };
}

function emptyPlan() {
  return {
    name: '',
    slug: '',
    description: '',
    type: 'esencial',
    templateItems: [],
    frequencies: [...FREQUENCIES],
    price: 0,
    includedItems: '',
    discountPercent: 0,
    image: null,
    isActive: true,
    isFeatured: false,
    isCustom: false,
    order: 0,
    benefits: '',
    seo: { metaTitle: '', metaDescription: '', canonical: '', noindex: false },
  };
}

function splitLines(value) {
  return String(value || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function mapPlan(plan) {
  if (!plan) return emptyPlan();
  return {
    ...emptyPlan(),
    ...plan,
    templateItems: (plan.templateItems || []).map((item) => ({
      label: item.label || '',
      category: item.category?.id || item.category || '',
      species: item.species || 'todos',
      modality: item.modality || 'any',
      quantity: item.quantity ?? 1,
      minAmount: item.minAmount ?? 0,
      choiceGroup: item.choiceGroup || '',
      required: item.required !== false,
      notes: item.notes || '',
    })),
    frequencies: plan.frequencies?.length ? plan.frequencies : [...FREQUENCIES],
    price: Number(plan.price) || 0,
    includedItems: (plan.includedItems || []).join('\n'),
    benefits: (plan.benefits || []).join('\n'),
    seo: {
      metaTitle: '',
      metaDescription: '',
      canonical: '',
      noindex: false,
      ...(plan.seo || {}),
    },
  };
}

export default function SubscriptionPlanForm({ open, plan, categories = [], onClose, onSaved }) {
  const [form, setForm] = useState(emptyPlan);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiNotice, setAiNotice] = useState('');

  useEffect(() => {
    if (!open) return;
    setForm(mapPlan(plan));
    setError('');
    setPickerOpen(false);
    setAiPrompt('');
    setAiError('');
    setAiNotice('');
  }, [open, plan]);

  const setField = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
  };

  const setTemplateItem = (index, key, value) => {
    setForm((current) => ({
      ...current,
      templateItems: current.templateItems.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: value } : item
      ),
    }));
  };

  const addTemplateItem = () => {
    setForm((current) => ({
      ...current,
      templateItems: [...current.templateItems, emptyTemplateItem()],
    }));
  };

  const removeTemplateItem = (index) => {
    setForm((current) => ({
      ...current,
      templateItems: current.templateItems.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const toggleFrequency = (frequency) => {
    setForm((current) => {
      const exists = current.frequencies.includes(frequency);
      const frequencies = exists
        ? current.frequencies.filter((value) => value !== frequency)
        : [...current.frequencies, frequency].sort((a, b) => a - b);
      return { ...current, frequencies };
    });
  };

  const generateSeo = async () => {
    if (!String(form.name || '').trim()) {
      setAiError('Escribí el nombre del plan antes de generar el SEO.');
      return;
    }

    setAiLoading(true);
    setAiError('');
    setAiNotice('');
    try {
      const data = await apiFetch('/api/admin/subscriptions/plans/generate-seo', {
        method: 'POST',
        body: {
          name: form.name,
          description: form.description,
          includedItems: splitLines(form.includedItems),
          benefits: splitLines(form.benefits),
          frequencies: form.frequencies.map(Number).filter(Boolean),
          price: Number(form.price) || 0,
          prompt: aiPrompt,
        },
      });

      setForm((current) => ({
        ...current,
        description: current.description || data.description || '',
        seo: {
          ...current.seo,
          metaTitle: data.seo?.metaTitle || current.seo.metaTitle,
          metaDescription: data.seo?.metaDescription || current.seo.metaDescription,
        },
      }));
      setAiNotice('SEO generado con IA. Revisalo antes de guardar el plan.');
    } catch (requestError) {
      setAiError(requestError.message);
    } finally {
      setAiLoading(false);
    }
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      const payload = {
        ...form,
        image: form.image || null,
        templateItems: form.templateItems.map((item) => ({
          ...item,
          category: item.category || null,
          quantity: Number(item.quantity) || 0,
          minAmount: Number(item.minAmount) || 0,
        })),
        discountPercent: Number(form.discountPercent) || 0,
        price: Number(form.price) || 0,
        includedItems: splitLines(form.includedItems),
        benefits: splitLines(form.benefits),
        order: Number(form.order) || 0,
      };
      delete payload.id;
      delete payload._id;
      const data = await apiFetch(
        plan?.id ? `/api/admin/subscriptions/plans/${plan.id}` : '/api/admin/subscriptions/plans',
        { method: plan?.id ? 'PATCH' : 'POST', body: payload }
      );
      onSaved?.(data.plan);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title={plan?.id ? 'Editar plan' : 'Nuevo plan'}
        description="Definí el precio, los ítems incluidos, la frecuencia y los beneficios del plan."
        size="xl"
        footer={
          <>
            <button type="button" className="btn-outline px-4 py-2 text-xs" onClick={onClose}>
              Cancelar
            </button>
            <button
              type="submit"
              form="subscription-plan-form"
              className="btn-primary px-4 py-2 text-xs"
              disabled={saving}
            >
              {saving ? 'Guardando...' : 'Guardar plan'}
            </button>
          </>
        }
      >
        <form id="subscription-plan-form" className="space-y-5" onSubmit={save}>
          {error ? <Alert tone="error">{error}</Alert> : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nombre" htmlFor="plan-name" required>
              <input
                id="plan-name"
                className="field-input"
                value={form.name}
                onChange={(event) => setField('name', event.target.value)}
                maxLength={120}
                required
              />
            </Field>
            <Field label="Slug" htmlFor="plan-slug" hint="Si lo dejás vacío se genera automáticamente.">
              <input
                id="plan-slug"
                className="field-input"
                value={form.slug || ''}
                onChange={(event) => setField('slug', event.target.value)}
                maxLength={140}
              />
            </Field>
            <Field label="Tipo de plan" htmlFor="plan-type">
              <select
                id="plan-type"
                className="field-input"
                value={form.type}
                onChange={(event) => setField('type', event.target.value)}
              >
                {PLAN_TYPES.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </Field>
            <Field
              label="Precio de la suscripción"
              htmlFor="plan-price"
              hint="Precio final por ciclo. Si es 0, se calcula según los productos y la tienda muestra “A cotizar”."
            >
              <input
                id="plan-price"
                type="number"
                min="0"
                step="1"
                className="field-input"
                value={form.price}
                onChange={(event) => setField('price', event.target.value)}
              />
            </Field>
            <Field label="Descuento del plan (%)" htmlFor="plan-discount" hint="0 usa el descuento global de suscriptores.">
              <input
                id="plan-discount"
                type="number"
                min="0"
                max="100"
                step="0.1"
                className="field-input"
                value={form.discountPercent}
                onChange={(event) => setField('discountPercent', event.target.value)}
              />
            </Field>
          </div>

          <Field label="Descripción" htmlFor="plan-description">
            <textarea
              id="plan-description"
              className="field-input min-h-24"
              value={form.description || ''}
              onChange={(event) => setField('description', event.target.value)}
              maxLength={2000}
            />
          </Field>

          <Field
            label="Ítems incluidos (texto)"
            htmlFor="plan-included-items"
            hint="Uno por línea. Se muestran en la tarjeta del plan en la tienda."
          >
            <textarea
              id="plan-included-items"
              className="field-input min-h-28"
              value={form.includedItems || ''}
              onChange={(event) => setField('includedItems', event.target.value)}
              placeholder={'Alimento para gatos\nPiedras sanitarias\n1 snack o juguete'}
            />
          </Field>

          <div>
            <p className="field-label">Imagen del plan</p>
            <div className="flex flex-wrap items-center gap-3">
              {form.image?.url ? (
                <img
                  src={form.image.url}
                  alt={form.image.alt || form.name}
                  className="h-24 w-36 rounded-base border border-border object-cover"
                />
              ) : (
                <span className="flex h-24 w-36 items-center justify-center rounded-base border border-dashed border-border bg-surface text-xs text-muted">
                  Sin imagen
                </span>
              )}
              <button type="button" className="btn-outline px-3 py-2 text-xs" onClick={() => setPickerOpen(true)}>
                Elegir / subir
              </button>
              {form.image ? (
                <button type="button" className="text-xs font-semibold text-error" onClick={() => setField('image', null)}>
                  Quitar
                </button>
              ) : null}
            </div>
          </div>

          <div className="rounded-base border border-border bg-surface p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold">Frecuencias disponibles</p>
                <p className="mt-0.5 text-xs text-muted">El cliente podrá elegir entre estas semanas.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {FREQUENCIES.map((frequency) => (
                  <label
                    key={frequency}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      form.frequencies.includes(frequency)
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border bg-background text-muted'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={form.frequencies.includes(frequency)}
                      onChange={() => toggleFrequency(frequency)}
                    />
                    Cada {frequency} sem.
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold">Ítems plantilla (opcional)</p>
                <p className="text-xs text-muted">Definen qué productos podrá elegir el cliente en el alta. Los ítems incluidos de arriba son el texto que se muestra en la tienda.</p>
              </div>
              <button type="button" className="btn-outline px-3 py-2 text-xs" onClick={addTemplateItem}>
                + Agregar ítem
              </button>
            </div>

            <div className="mt-3 space-y-3">
              {form.templateItems.map((item, index) => (
                <div key={index} className="rounded-base border border-border bg-background p-3">
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    <Field label="Nombre del ítem" htmlFor={`template-label-${index}`} required>
                      <input
                        id={`template-label-${index}`}
                        className="field-input"
                        value={item.label}
                        onChange={(event) => setTemplateItem(index, 'label', event.target.value)}
                        required
                      />
                    </Field>
                    <Field label="Categoría sugerida" htmlFor={`template-category-${index}`}>
                      <select
                        id={`template-category-${index}`}
                        className="field-input"
                        value={item.category || ''}
                        onChange={(event) => setTemplateItem(index, 'category', event.target.value)}
                      >
                        <option value="">Sin categoría</option>
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.parent?.name ? `${category.parent.name} / ` : ''}{category.name}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Especie" htmlFor={`template-species-${index}`}>
                      <select
                        id={`template-species-${index}`}
                        className="field-input"
                        value={item.species}
                        onChange={(event) => setTemplateItem(index, 'species', event.target.value)}
                      >
                        {SPECIES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                      </select>
                    </Field>
                    <Field label="Modalidad" htmlFor={`template-modality-${index}`}>
                      <select
                        id={`template-modality-${index}`}
                        className="field-input"
                        value={item.modality}
                        onChange={(event) => setTemplateItem(index, 'modality', event.target.value)}
                      >
                        {MODALITIES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                      </select>
                    </Field>
                    <Field label="Cantidad" htmlFor={`template-quantity-${index}`}>
                      <input
                        id={`template-quantity-${index}`}
                        type="number"
                        min="0"
                        step="0.1"
                        className="field-input"
                        value={item.quantity}
                        onChange={(event) => setTemplateItem(index, 'quantity', event.target.value)}
                      />
                    </Field>
                    <Field label="Grupo de opción" htmlFor={`template-group-${index}`} hint="Mismo grupo = elige una opción.">
                      <input
                        id={`template-group-${index}`}
                        className="field-input"
                        value={item.choiceGroup}
                        onChange={(event) => setTemplateItem(index, 'choiceGroup', event.target.value)}
                      />
                    </Field>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <label className="flex items-center gap-2 text-xs font-semibold">
                      <input
                        type="checkbox"
                        checked={item.required !== false}
                        onChange={(event) => setTemplateItem(index, 'required', event.target.checked)}
                      />
                      Obligatorio
                    </label>
                    <button
                      type="button"
                      className="text-xs font-semibold text-error"
                      onClick={() => removeTemplateItem(index)}
                    >
                      Quitar ítem
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Field label="Beneficios" htmlFor="plan-benefits" hint="Uno por línea.">
            <textarea
              id="plan-benefits"
              className="field-input min-h-20"
              value={form.benefits || ''}
              onChange={(event) => setField('benefits', event.target.value)}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-4">
            <Field label="Orden" htmlFor="plan-order">
              <input
                id="plan-order"
                type="number"
                min="0"
                className="field-input"
                value={form.order}
                onChange={(event) => setField('order', event.target.value)}
              />
            </Field>
            <label className="flex items-center gap-2 self-end text-sm font-semibold">
              <input type="checkbox" checked={form.isActive !== false} onChange={(event) => setField('isActive', event.target.checked)} />
              Activo
            </label>
            <label className="flex items-center gap-2 self-end text-sm font-semibold">
              <input type="checkbox" checked={Boolean(form.isFeatured)} onChange={(event) => setField('isFeatured', event.target.checked)} />
              Destacado
            </label>
            <label className="flex items-center gap-2 self-end text-sm font-semibold">
              <input type="checkbox" checked={Boolean(form.isCustom)} onChange={(event) => setField('isCustom', event.target.checked)} />
              A gusto del cliente
            </label>
          </div>

          <details className="rounded-base border border-border bg-surface p-4">
            <summary className="cursor-pointer text-sm font-bold">SEO del plan</summary>
            <div className="mt-3 grid gap-4">
              <div className="rounded-base border border-accent/30 bg-accent/5 p-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold">Completar SEO con IA</p>
                    <p className="mt-1 max-w-xl text-xs leading-5 text-muted">
                      Usa el nombre, la descripción, los ítems y las frecuencias actuales para
                      proponer meta título y meta descripción. Revisá el resultado antes de
                      guardar.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-primary px-4 py-2 text-xs"
                    onClick={generateSeo}
                    disabled={aiLoading || !String(form.name || '').trim()}
                  >
                    {aiLoading ? 'Generando...' : 'Generar SEO'}
                  </button>
                </div>
                <div className="mt-3">
                  <Field
                    label="Instrucciones para la IA (opcional)"
                    htmlFor="plan-ai-prompt"
                    hint="Ej: destacá el 25% de descuento recurrente o un tono más directo."
                  >
                    <textarea
                      id="plan-ai-prompt"
                      className="field-input min-h-16"
                      value={aiPrompt}
                      onChange={(event) => setAiPrompt(event.target.value)}
                      maxLength={1000}
                      placeholder="Indicaciones adicionales..."
                    />
                  </Field>
                </div>
                {aiError ? <div className="mt-3"><Alert tone="error">{aiError}</Alert></div> : null}
                {aiNotice ? <div className="mt-3"><Alert tone="success">{aiNotice}</Alert></div> : null}
              </div>

              <Field label="Meta título" htmlFor="plan-meta-title">
                <input
                  id="plan-meta-title"
                  className="field-input"
                  value={form.seo.metaTitle}
                  onChange={(event) => setField('seo', { ...form.seo, metaTitle: event.target.value })}
                  maxLength={70}
                />
              </Field>
              <Field label="Meta descripción" htmlFor="plan-meta-description">
                <textarea
                  id="plan-meta-description"
                  className="field-input min-h-20"
                  value={form.seo.metaDescription}
                  onChange={(event) => setField('seo', { ...form.seo, metaDescription: event.target.value })}
                  maxLength={180}
                />
              </Field>
            </div>
          </details>
        </form>
      </Modal>

      <MediaPicker
        key={pickerOpen ? 'open' : 'closed'}
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        uploadFolder="subscriptions"
        selected={form.image ? [form.image] : []}
        onSelect={(assets) => setField('image', assets[0] || null)}
      />
    </>
  );
}

export { PLAN_TYPES, FREQUENCIES };
