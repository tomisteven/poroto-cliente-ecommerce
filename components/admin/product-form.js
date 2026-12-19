'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '@/lib/api';
import {
  BREED_SIZE_OPTIONS,
  PRODUCT_STATUS_OPTIONS,
  PRODUCT_TYPE_OPTIONS,
  SPECIES_OPTIONS,
  STAGE_OPTIONS,
} from '@/lib/catalog';
import { formatCurrency, toDateTimeLocal } from '@/lib/format';
import MediaPicker from './media-picker';
import { Alert, Badge, Field, Modal, Spinner } from './ui';

function emptyProduct() {
  return {
    name: '',
    slug: '',
    shortDescription: '',
    description: '',
    category: '',
    brand: '',
    tags: [],
    species: 'otros',
    stage: 'todas',
    breedSize: 'todas',
    images: [],
    type: 'unit',
    price: '',
    offerPrice: '',
    offerStartsAt: '',
    offerEndsAt: '',
    pricePerKg: '',
    saleByKg: false,
    cost: '',
    costPerKg: '',
    options: [],
    stock: '0',
    stockKg: '0',
    minStock: '3',
    minStockKg: '2',
    bulkMinKg: '',
    bulkStepKg: '',
    bulkMinAmount: '',
    weightKg: '',
    sku: '',
    status: 'borrador',
    isFeatured: false,
    subscriptionOnly: false,
    order: '0',
    variantGroup: '',
    relatedProducts: [],
    faqs: [],
    seo: {
      metaTitle: '',
      metaDescription: '',
      canonical: '',
      noindex: false,
    },
  };
}

function mapProduct(product) {
  return {
    ...emptyProduct(),
    name: product.name || '',
    slug: product.slug || '',
    shortDescription: product.shortDescription || '',
    description: product.description || '',
    category: product.category?.id || '',
    brand: product.brand?.id || '',
    tags: (product.tags || []).map((tag) => tag.id).filter(Boolean),
    species: product.species || 'otros',
    stage: product.stage || 'todas',
    breedSize: product.breedSize || 'todas',
    images: (product.images || []).map((image, index) => ({
      url: image.url,
      publicId: image.publicId,
      alt: image.alt || '',
      order: index,
      isPrimary: Boolean(image.isPrimary),
    })),
    type: product.type || 'unit',
    price: product.price ?? '',
    offerPrice: product.offerPrice ?? '',
    offerStartsAt: toDateTimeLocal(product.offerStartsAt),
    offerEndsAt: toDateTimeLocal(product.offerEndsAt),
    pricePerKg: product.pricePerKg ?? '',
    saleByKg: Boolean(product.saleByKg),
    cost: product.cost ?? '',
    costPerKg: product.costPerKg ?? '',
    options: (product.options || []).map((option) => ({
      id: option.id || option._id || '',
      label: option.label || '',
      price: option.price ?? '',
      cost: option.cost ?? '',
      stock: option.stock === null || option.stock === undefined ? '' : option.stock,
      sku: option.sku || '',
      isActive: option.isActive !== false,
    })),
    stock: product.stock ?? 0,
    stockKg: product.stockKg ?? 0,
    minStock: product.minStock ?? 3,
    minStockKg: product.minStockKg ?? 2,
    bulkMinKg: product.bulkMinKg ?? '',
    bulkStepKg: product.bulkStepKg ?? '',
    bulkMinAmount: product.bulkMinAmount ?? '',
    weightKg: product.weightKg ?? '',
    sku: product.sku || '',
    status: product.status || 'borrador',
    isFeatured: Boolean(product.isFeatured),
    subscriptionOnly: Boolean(product.subscriptionOnly),
    order: product.order ?? 0,
    variantGroup: product.variantGroup || '',
    relatedProducts: product.relatedProducts || [],
    faqs: (product.faqs || []).map((faq) => ({
      question: faq.question || '',
      answer: faq.answer || '',
    })),
    seo: {
      metaTitle: product.seo?.metaTitle || '',
      metaDescription: product.seo?.metaDescription || '',
      canonical: product.seo?.canonical || '',
      noindex: Boolean(product.seo?.noindex),
    },
  };
}

function Section({ title, description, children, className = '' }) {
  return (
    <section className={`surface-card p-5 ${className}`}>
      <div className="mb-4">
        <h2 className="text-lg font-bold">{title}</h2>
        {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

function normalizePrimary(images) {
  let primaryFound = false;

  const normalized = images.map((image, index) => {
    const isPrimary = Boolean(image.isPrimary) && !primaryFound;
    if (isPrimary) primaryFound = true;
    return { ...image, order: index, isPrimary };
  });

  if (normalized.length > 0 && !primaryFound) normalized[0].isPrimary = true;

  return normalized;
}

export default function ProductForm({ productId }) {
  const router = useRouter();
  const [form, setForm] = useState(emptyProduct);
  const [options, setOptions] = useState({ categories: [], brands: [], tags: [], products: [] });
  const [loading, setLoading] = useState(Boolean(productId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [pickerOpen, setPickerOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiNotice, setAiNotice] = useState('');
  const [aiNoticeTone, setAiNoticeTone] = useState('success');
  const [aiSources, setAiSources] = useState([]);
  const [brandModalOpen, setBrandModalOpen] = useState(false);
  const [brandForm, setBrandForm] = useState({ name: '', website: '' });
  const [brandSaving, setBrandSaving] = useState(false);
  const [brandError, setBrandError] = useState('');
  const [brandNotice, setBrandNotice] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [categories, brands, tags, products] = await Promise.all([
          apiFetch('/api/admin/categories?limit=200'),
          apiFetch('/api/admin/brands?limit=200'),
          apiFetch('/api/admin/tags?limit=200'),
          apiFetch('/api/admin/products?limit=100'),
        ]);

        if (!active) return;
        setOptions({
          categories: categories.items || [],
          brands: brands.items || [],
          tags: tags.items || [],
          products: products.items || [],
        });

        if (productId) {
          const data = await apiFetch(`/api/admin/products/${productId}`);
          if (active) setForm(mapProduct(data.product));
        }
      } catch (loadError) {
        if (active) setError(loadError.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [productId]);

  const setField = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  };

  const setSeo = (name, value) => {
    setForm((current) => ({ ...current, seo: { ...current.seo, [name]: value } }));
    setFieldErrors((current) => {
      const key = `seo.${name}`;
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const fieldError = (name) => {
    const value = fieldErrors[name];
    if (!value) return '';
    if (Array.isArray(value)) return value[0];
    return String(value);
  };

  const generateProductAi = async () => {
    if (!form.name.trim()) {
      setAiError('Escribí el nombre del producto antes de generar.');
      return;
    }

    setAiLoading(true);
    setAiError('');
    setAiNotice('');
    setAiSources([]);

    try {
      const category = options.categories.find(
        (item) => String(item.id) === String(form.category)
      );
      const brand = options.brands.find((item) => String(item.id) === String(form.brand));
      const tags = options.tags
        .filter((item) => form.tags.some((tagId) => String(tagId) === String(item.id)))
        .map((item) => item.name);

      const data = await apiFetch('/api/admin/products/generate-content', {
        method: 'POST',
        body: {
          name: form.name,
          sku: form.sku,
          brandName: brand?.name || '',
          categoryName: category?.name || '',
          tags,
          species: form.species,
          stage: form.stage,
          breedSize: form.breedSize,
          type: form.type,
          weightKg: Number(form.weightKg) || 0,
          currentShortDescription: form.shortDescription,
          currentDescription: form.description,
          prompt: aiPrompt,
        },
      });

      setForm((current) => ({
        ...current,
        shortDescription: data.shortDescription || current.shortDescription,
        description: data.description || current.description,
        seo: {
          ...current.seo,
          metaTitle: data.seo?.metaTitle || current.seo.metaTitle,
          metaDescription: data.seo?.metaDescription || current.seo.metaDescription,
        },
      }));
      setAiSources(data.sources || []);
      setAiNoticeTone(data.searched ? 'success' : 'warning');
      setAiNotice(
        data.searched
          ? 'Descripción y SEO generados con búsqueda en internet. Revisalos antes de guardar.'
          : 'No se pudo buscar en internet. Se generó con los datos del producto; revisalo antes de guardar.'
      );
    } catch (requestError) {
      setAiError(requestError.message);
    } finally {
      setAiLoading(false);
    }
  };

  const openBrandModal = () => {
    setBrandForm({ name: '', website: '' });
    setBrandError('');
    setBrandNotice('');
    setBrandModalOpen(true);
  };

  const createBrand = async (event) => {
    event.preventDefault();
    const name = brandForm.name.trim();

    if (!name) {
      setBrandError('Ingresá el nombre de la marca.');
      return;
    }

    setBrandSaving(true);
    setBrandError('');

    try {
      const data = await apiFetch('/api/admin/brands', {
        method: 'POST',
        body: {
          name,
          website: brandForm.website.trim(),
        },
      });
      const brand = data.brand || data;

      setOptions((current) => ({
        ...current,
        brands: [...current.brands, brand],
      }));
      setField('brand', brand.id);
      setBrandModalOpen(false);
      setBrandNotice(`Marca "${brand.name}" creada y seleccionada.`);
    } catch (requestError) {
      const websiteError = requestError.details?.website;
      setBrandError(
        Array.isArray(websiteError) ? websiteError[0] : websiteError || requestError.message
      );
    } finally {
      setBrandSaving(false);
    }
  };

  const handleImagesSelected = (assets) => {
    setForm((current) => {
      const existing = new Map(current.images.map((image) => [image.publicId, image]));
      const images = assets.map((asset) => {
        const previous = existing.get(asset.publicId);
        return {
          url: asset.url,
          publicId: asset.publicId,
          alt: previous?.alt || asset.alt || '',
          order: 0,
          isPrimary: Boolean(previous?.isPrimary),
        };
      });

      return { ...current, images: normalizePrimary(images) };
    });
  };

  const handleFileUpload = async (files) => {
    setUploadError('');
    setUploading(true);

    try {
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', 'products');

        const data = await apiFetch('/api/admin/media', {
          method: 'POST',
          body: formData,
        });

        const media = data.media || data;
        setForm((current) => {
          const existing = new Map(current.images.map((image) => [image.publicId, image]));
          const images = [
            ...current.images,
            {
              url: media.url,
              publicId: media.publicId,
              alt: media.alt || file.name.replace(/\.[^/.]+$/, ''),
              order: current.images.length,
              isPrimary: current.images.length === 0,
            },
          ];
          return { ...current, images: normalizePrimary(images) };
        });
      }
    } catch (err) {
      setUploadError(err.message || 'Error subiendo imágenes');
    } finally {
      setUploading(false);
    }
  };

  const setPrimaryImage = (publicId) => {
    setForm((current) => ({
      ...current,
      images: current.images.map((image) => ({
        ...image,
        isPrimary: image.publicId === publicId,
      })),
    }));
  };

  const removeImage = (publicId) => {
    setForm((current) => ({
      ...current,
      images: normalizePrimary(current.images.filter((image) => image.publicId !== publicId)),
    }));
  };

  const moveImage = (index, direction) => {
    setForm((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.images.length) return current;

      const images = [...current.images];
      [images[index], images[target]] = [images[target], images[index]];
      return { ...current, images: normalizePrimary(images) };
    });
  };

  const setImageAlt = (publicId, alt) => {
    setForm((current) => ({
      ...current,
      images: current.images.map((image) =>
        image.publicId === publicId ? { ...image, alt } : image
      ),
    }));
  };

  const addFaq = () => {
    setForm((current) => ({
      ...current,
      faqs: [...current.faqs, { question: '', answer: '' }],
    }));
  };

  const setFaq = (index, name, value) => {
    setForm((current) => ({
      ...current,
      faqs: current.faqs.map((faq, faqIndex) =>
        faqIndex === index ? { ...faq, [name]: value } : faq
      ),
    }));
  };

  const removeFaq = (index) => {
    setForm((current) => ({
      ...current,
      faqs: current.faqs.filter((_, faqIndex) => faqIndex !== index),
    }));
  };

  const addOption = () => {
    setForm((current) => ({
      ...current,
      options: [...current.options, { id: '', label: '', price: '', cost: '', stock: '', sku: '', isActive: true }],
    }));
  };

  const setOption = (index, name, value) => {
    setForm((current) => ({
      ...current,
      options: current.options.map((option, optionIndex) =>
        optionIndex === index ? { ...option, [name]: value } : option
      ),
    }));
  };

  const removeOption = (index) => {
    setForm((current) => ({
      ...current,
      options: current.options.filter((_, optionIndex) => optionIndex !== index),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setFieldErrors({});

    const payload = {
      ...form,
      category: form.category || null,
      brand: form.brand || null,
      slug: form.slug.trim() || undefined,
      sku: form.sku.trim(),
      price: form.type === 'unit' ? form.price : undefined,
      pricePerKg:
        form.type === 'bulk' || (form.type === 'unit' && form.saleByKg)
          ? form.pricePerKg !== ''
            ? form.pricePerKg
            : Number(form.weightKg) > 0 && Number(form.price) > 0
              ? Math.round(Number(form.price) / Number(form.weightKg))
              : ''
          : undefined,
      saleByKg: form.type === 'bulk' ? true : Boolean(form.saleByKg),
      offerPrice: form.offerPrice === '' ? null : form.offerPrice,
      offerStartsAt: form.offerStartsAt
        ? new Date(form.offerStartsAt).toISOString()
        : null,
      offerEndsAt: form.offerEndsAt ? new Date(form.offerEndsAt).toISOString() : null,
      bulkMinKg: form.bulkMinKg === '' ? null : form.bulkMinKg,
      bulkStepKg: form.bulkStepKg === '' ? null : form.bulkStepKg,
      bulkMinAmount: form.bulkMinAmount === '' ? null : form.bulkMinAmount,
      weightKg: form.weightKg === '' ? 0 : form.weightKg,
      images: form.images.map((image, index) => ({
        url: image.url,
        publicId: image.publicId,
        alt: image.alt,
        order: index,
        isPrimary: Boolean(image.isPrimary),
      })),
      options: form.options
        .map((option) => ({
          ...(option.id ? { id: option.id } : {}),
          label: String(option.label || '').trim(),
          price: option.price === '' ? 0 : Number(option.price),
          cost:
            option.cost === '' || option.cost === null || option.cost === undefined
              ? null
              : Number(option.cost),
          stock:
            option.stock === '' || option.stock === null || option.stock === undefined
              ? null
              : Number(option.stock),
          sku: option.sku || '',
          isActive: option.isActive !== false,
        }))
        .filter((option) => option.label),
      faqs: form.faqs.filter((faq) => faq.question.trim() && faq.answer.trim()),
    };

    try {
      await apiFetch(productId ? `/api/admin/products/${productId}` : '/api/admin/products', {
        method: productId ? 'PATCH' : 'POST',
        body: payload,
      });
      router.push('/admin/catalogo');
      router.refresh();
    } catch (saveError) {
      setError(saveError.message);
      if (saveError.details && typeof saveError.details === 'object') {
        setFieldErrors(saveError.details);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async () => {
    if (!productId) return;
    if (!window.confirm('¿Archivar este producto? Dejará de mostrarse en la tienda.')) return;

    setSaving(true);
    setError('');

    try {
      await apiFetch(`/api/admin/products/${productId}`, { method: 'DELETE' });
      router.push('/admin/catalogo');
      router.refresh();
    } catch (archiveError) {
      setError(archiveError.message);
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16">
        <Spinner label="Cargando producto..." />
      </div>
    );
  }

  const optionPrices = form.options
    .map((option) => Number(option.price))
    .filter((price) => Number.isFinite(price) && price > 0);
  const hasOptionPrices = optionPrices.length > 0;
  const displayPrice =
    form.type === 'bulk'
      ? form.pricePerKg
      : hasOptionPrices
        ? Math.min(...optionPrices)
        : form.offerPrice || form.price;
  const priceSuffix = form.type === 'bulk' ? ' / kg' : '';
  const normalPrice = Number(form.price) || 0;
  const offerPrice = Number(form.offerPrice) || 0;
  const discountPercent =
    form.type === 'unit' && normalPrice > 0 && offerPrice > 0 && offerPrice < normalPrice
      ? Math.round(((normalPrice - offerPrice) / normalPrice) * 100)
      : 0;
  const discountAmount = discountPercent > 0 ? normalPrice - offerPrice : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/admin/catalogo" className="text-sm font-semibold text-primary">
            ← Volver al catálogo
          </Link>
          <h1 className="mt-1 text-3xl font-extrabold">
            {productId ? form.name || 'Editar producto' : 'Nuevo producto'}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Los cambios se guardan en la base y se reflejan en el storefront cuando el producto
            está activo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {productId && form.slug ? (
            <a
              href={`/producto/${form.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline px-4 py-2 text-xs"
            >
              Ver en la web ↗
            </a>
          ) : null}
          <Link href="/admin/catalogo" className="btn-outline px-4 py-2 text-xs">
            Cancelar
          </Link>
          {productId ? (
            <button
              type="button"
              onClick={handleArchive}
              disabled={saving}
              className="rounded-button border border-border px-4 py-2 text-xs font-semibold text-muted transition hover:border-error hover:text-error disabled:opacity-60"
            >
              Archivar
            </button>
          ) : null}
          <button
            type="submit"
            form="product-form"
            className="btn-primary px-4 py-2 text-xs"
            disabled={saving}
          >
            {saving ? 'Guardando...' : 'Guardar producto'}
          </button>
        </div>
      </div>

      {error ? <Alert tone="error" title="No se pudo guardar">{error}</Alert> : null}

      <form id="product-form" onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6">
            <Section title="Información básica">
              <div className="grid gap-4">
                <Field label="Nombre" htmlFor="name" required error={fieldError('name')}>
                  <input
                    id="name"
                    className="field-input"
                    value={form.name}
                    onChange={(event) => setField('name', event.target.value)}
                    maxLength={180}
                    required
                  />
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Slug"
                    htmlFor="slug"
                    hint="Si lo dejás vacío, se genera desde el nombre."
                    error={fieldError('slug')}
                  >
                    <input
                      id="slug"
                      className="field-input"
                      value={form.slug}
                      onChange={(event) => setField('slug', event.target.value)}
                      maxLength={180}
                    />
                  </Field>
                  <Field label="SKU" htmlFor="sku" error={fieldError('sku')}>
                    <input
                      id="sku"
                      className="field-input"
                      value={form.sku}
                      onChange={(event) => setField('sku', event.target.value)}
                      maxLength={60}
                    />
                  </Field>
                </div>

                <Field
                  label="Descripción corta"
                  htmlFor="shortDescription"
                  hint="Máximo 300 caracteres. Se usa en listados y tarjetas."
                  error={fieldError('shortDescription')}
                >
                  <textarea
                    id="shortDescription"
                    className="field-input min-h-20"
                    value={form.shortDescription}
                    onChange={(event) => setField('shortDescription', event.target.value)}
                    maxLength={300}
                  />
                </Field>

                <Field
                  label="Descripción"
                  htmlFor="description"
                  hint="Acepta HTML básico: párrafos, listas, negritas y enlaces."
                  error={fieldError('description')}
                >
                  <textarea
                    id="description"
                    className="field-input min-h-40 font-mono text-xs"
                    value={form.description}
                    onChange={(event) => setField('description', event.target.value)}
                  />
                </Field>
              </div>
            </Section>

            <Section
              title="Precio y stock"
              description="Elegí si el producto se vende por unidad o fraccionado por kilo."
            >
              <div className="grid gap-3 sm:grid-cols-2">
                {PRODUCT_TYPE_OPTIONS.map((option) => (
                  <label
                    key={option.value}
                    className={`cursor-pointer rounded-base border p-4 transition ${
                      form.type === option.value
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="type"
                      value={option.value}
                      checked={form.type === option.value}
                      onChange={(event) => setField('type', event.target.value)}
                      className="sr-only"
                    />
                    <p className="text-sm font-bold">{option.label}</p>
                    <p className="mt-1 text-xs text-muted">
                      {option.value === 'unit'
                        ? 'Bolsa cerrada, accesorio o producto con stock por unidad.'
                        : 'Alimento a granel con precio por kilo y stock en kilos.'}
                    </p>
                  </label>
                ))}
              </div>

              <div className="mt-5 rounded-base border border-border bg-surface p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">
                  Precio que verá el cliente
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <p className="text-2xl font-extrabold">
                    {formatCurrency(displayPrice)}
                    <span className="text-sm font-semibold text-muted">{priceSuffix}</span>
                  </p>
                  {discountPercent > 0 ? (
                    <span className="rounded-full bg-secondary/10 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wide text-secondary">
                      -{discountPercent}% de descuento
                    </span>
                  ) : null}
                </div>
                {discountPercent > 0 ? (
                  <p className="mt-1 text-xs text-muted">
                    Ahorro para el cliente: {formatCurrency(discountAmount)}.
                  </p>
                ) : null}
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {form.type === 'unit' ? (
                  <>
                    <Field
                      label="Precio"
                      htmlFor="price"
                      required={!hasOptionPrices}
                      hint={
                        hasOptionPrices
                          ? 'Opcional si cargás presentaciones con precio. El precio base se usa como referencia.'
                          : undefined
                      }
                      error={fieldError('price')}
                    >
                      <input
                        id="price"
                        type="number"
                        min="0"
                        step="0.01"
                        className="field-input"
                        value={form.price}
                        onChange={(event) => setField('price', event.target.value)}
                        required={!hasOptionPrices}
                      />
                    </Field>
                    <Field
                      label="Precio de oferta"
                      htmlFor="offerPrice"
                      hint={
                        discountPercent > 0
                          ? `Estás descontando ${discountPercent}% (${formatCurrency(discountAmount)} de ahorro).`
                          : 'Opcional. Debe ser menor o igual al precio normal.'
                      }
                      error={fieldError('offerPrice')}
                    >
                      <input
                        id="offerPrice"
                        type="number"
                        min="0"
                        step="0.01"
                        className="field-input"
                        value={form.offerPrice}
                        onChange={(event) => setField('offerPrice', event.target.value)}
                      />
                    </Field>
                    <Field label="Oferta desde" htmlFor="offerStartsAt" error={fieldError('offerStartsAt')}>
                      <input
                        id="offerStartsAt"
                        type="datetime-local"
                        className="field-input"
                        value={form.offerStartsAt}
                        onChange={(event) => setField('offerStartsAt', event.target.value)}
                      />
                    </Field>
                    <Field label="Oferta hasta" htmlFor="offerEndsAt" error={fieldError('offerEndsAt')}>
                      <input
                        id="offerEndsAt"
                        type="datetime-local"
                        className="field-input"
                        value={form.offerEndsAt}
                        onChange={(event) => setField('offerEndsAt', event.target.value)}
                      />
                    </Field>
                    <Field label="Stock" htmlFor="stock" error={fieldError('stock')}>
                      <input
                        id="stock"
                        type="number"
                        min="0"
                        step="1"
                        className="field-input"
                        value={form.stock}
                        onChange={(event) => setField('stock', event.target.value)}
                      />
                    </Field>
                    <Field
                      label="Stock mínimo"
                      htmlFor="minStock"
                      hint="Se usa para alertas de stock bajo."
                      error={fieldError('minStock')}
                    >
                      <input
                        id="minStock"
                        type="number"
                        min="0"
                        step="1"
                        className="field-input"
                        value={form.minStock}
                        onChange={(event) => setField('minStock', event.target.value)}
                      />
                    </Field>
                    <label className="flex items-center gap-2 self-end text-sm font-semibold sm:col-span-2">
                      <input
                        type="checkbox"
                        checked={Boolean(form.saleByKg)}
                        onChange={(event) => setField('saleByKg', event.target.checked)}
                      />
                      Vender también por kilo en la tienda y suscripciones
                    </label>
                    {form.saleByKg ? (
                      <>
                        <Field
                          label="Precio por kilo"
                          htmlFor="pricePerKg"
                          required
                          hint="Si lo dejás vacío y cargaste el peso, se calcula como precio ÷ peso."
                          error={fieldError('pricePerKg')}
                        >
                          <input
                            id="pricePerKg"
                            type="number"
                            min="0"
                            step="0.01"
                            className="field-input"
                            value={form.pricePerKg}
                            onChange={(event) => setField('pricePerKg', event.target.value)}
                          />
                        </Field>
                        <Field
                          label="Stock en kilos para venta fraccionada"
                          htmlFor="stockKg"
                          hint="Stock independiente del stock por unidad."
                          error={fieldError('stockKg')}
                        >
                          <input
                            id="stockKg"
                            type="number"
                            min="0"
                            step="0.1"
                            className="field-input"
                            value={form.stockKg}
                            onChange={(event) => setField('stockKg', event.target.value)}
                          />
                        </Field>
                        <Field
                          label="Stock mínimo en kilos"
                          htmlFor="minStockKg"
                          error={fieldError('minStockKg')}
                        >
                          <input
                            id="minStockKg"
                            type="number"
                            min="0"
                            step="0.1"
                            className="field-input"
                            value={form.minStockKg}
                            onChange={(event) => setField('minStockKg', event.target.value)}
                          />
                        </Field>
                      </>
                    ) : null}
                  </>
                ) : (
                  <>
                    <Field
                      label="Precio por kilo"
                      htmlFor="pricePerKg"
                      required
                      error={fieldError('pricePerKg')}
                    >
                      <input
                        id="pricePerKg"
                        type="number"
                        min="0"
                        step="0.01"
                        className="field-input"
                        value={form.pricePerKg}
                        onChange={(event) => setField('pricePerKg', event.target.value)}
                        required
                      />
                    </Field>
                    <Field label="Stock en kilos" htmlFor="stockKg" error={fieldError('stockKg')}>
                      <input
                        id="stockKg"
                        type="number"
                        min="0"
                        step="0.1"
                        className="field-input"
                        value={form.stockKg}
                        onChange={(event) => setField('stockKg', event.target.value)}
                      />
                    </Field>
                    <Field
                      label="Stock mínimo en kilos"
                      htmlFor="minStockKg"
                      error={fieldError('minStockKg')}
                    >
                      <input
                        id="minStockKg"
                        type="number"
                        min="0"
                        step="0.1"
                        className="field-input"
                        value={form.minStockKg}
                        onChange={(event) => setField('minStockKg', event.target.value)}
                      />
                    </Field>
                    <Field
                      label="Compra mínima en kg"
                      htmlFor="bulkMinKg"
                      hint="Vacío usa la configuración global."
                      error={fieldError('bulkMinKg')}
                    >
                      <input
                        id="bulkMinKg"
                        type="number"
                        min="0"
                        step="0.1"
                        className="field-input"
                        value={form.bulkMinKg}
                        onChange={(event) => setField('bulkMinKg', event.target.value)}
                      />
                    </Field>
                    <Field
                      label="Paso en kg"
                      htmlFor="bulkStepKg"
                      hint="Por ejemplo 0,5 kg."
                      error={fieldError('bulkStepKg')}
                    >
                      <input
                        id="bulkStepKg"
                        type="number"
                        min="0"
                        step="0.1"
                        className="field-input"
                        value={form.bulkStepKg}
                        onChange={(event) => setField('bulkStepKg', event.target.value)}
                      />
                    </Field>
                    <Field
                      label="Compra mínima en pesos"
                      htmlFor="bulkMinAmount"
                      hint="Opcional, para venta por monto."
                      error={fieldError('bulkMinAmount')}
                    >
                      <input
                        id="bulkMinAmount"
                        type="number"
                        min="0"
                        step="1"
                        className="field-input"
                        value={form.bulkMinAmount}
                        onChange={(event) => setField('bulkMinAmount', event.target.value)}
                      />
                    </Field>
                  </>
                )}
              </div>

              <div className="mt-4 grid gap-3 rounded-base border border-border bg-surface p-4 sm:grid-cols-2">
                <Field
                  label="Costo por unidad"
                  htmlFor="cost"
                  hint="Costo interno para calcular ganancia. No se muestra en la tienda."
                >
                  <input
                    id="cost"
                    type="number"
                    min="0"
                    step="0.01"
                    className="field-input"
                    value={form.cost}
                    onChange={(event) => setField('cost', event.target.value)}
                    placeholder="Opcional"
                  />
                </Field>
                <Field
                  label="Costo por kilo"
                  htmlFor="costPerKg"
                  hint="Costo interno para productos fraccionados."
                >
                  <input
                    id="costPerKg"
                    type="number"
                    min="0"
                    step="0.01"
                    className="field-input"
                    value={form.costPerKg}
                    onChange={(event) => setField('costPerKg', event.target.value)}
                    placeholder="Opcional"
                  />
                </Field>
              </div>

              <div className="mt-5 rounded-base border border-border bg-surface p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold">Presentaciones y pesos</p>
                    <p className="mt-1 max-w-xl text-xs leading-5 text-muted">
                      Cargá cada opción con su precio (por ejemplo 400 g, 1,5 kg y 7,5 kg) para no
                      duplicar el producto. En los productos fraccionados la bolsa de 1 kg se agrega
                      automáticamente.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-outline px-3 py-1.5 text-xs"
                    onClick={addOption}
                  >
                    + Agregar presentación
                  </button>
                </div>

                {form.options.length === 0 ? (
                  <p className="mt-3 rounded-base border border-dashed border-border bg-background px-3 py-4 text-xs text-muted">
                    Sin presentaciones. El producto se vende con el precio y el stock generales.
                  </p>
                ) : (
                  <div className="mt-3 space-y-3">
                    {form.options.map((option, index) => (
                      <div
                        key={index}
                        className="rounded-base border border-border bg-background p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-bold uppercase tracking-wide text-muted">
                            Presentación {index + 1}
                          </p>
                          <button
                            type="button"
                            className="text-xs font-semibold text-error"
                            onClick={() => removeOption(index)}
                          >
                            Quitar
                          </button>
                        </div>

                        <div className="mt-2 grid gap-3 sm:grid-cols-2">
                          <Field
                            label="Peso o nombre"
                            htmlFor={`option-label-${index}`}
                            hint="Ej.: 400 g, 1,5 kg. Si ponés solo un número se toma como kg."
                          >
                            <input
                              id={`option-label-${index}`}
                              className="field-input"
                              placeholder="400 g"
                              value={option.label}
                              onChange={(event) => setOption(index, 'label', event.target.value)}
                              maxLength={60}
                            />
                          </Field>
                          <Field label="Precio" htmlFor={`option-price-${index}`}>
                            <input
                              id={`option-price-${index}`}
                              type="number"
                              min="0"
                              step="1"
                              className="field-input"
                              value={option.price}
                              onChange={(event) => setOption(index, 'price', event.target.value)}
                            />
                          </Field>
                          <Field label="Costo (opcional)" htmlFor={`option-cost-${index}`}>
                            <input
                              id={`option-cost-${index}`}
                              type="number"
                              min="0"
                              step="1"
                              className="field-input"
                              value={option.cost ?? ''}
                              onChange={(event) => setOption(index, 'cost', event.target.value)}
                            />
                          </Field>
                          <Field
                            label="Stock (opcional)"
                            htmlFor={`option-stock-${index}`}
                            hint="Si lo dejás vacío se usa el stock general del producto."
                          >
                            <input
                              id={`option-stock-${index}`}
                              type="number"
                              min="0"
                              step="1"
                              className="field-input"
                              value={option.stock}
                              onChange={(event) => setOption(index, 'stock', event.target.value)}
                            />
                          </Field>
                          <Field label="SKU (opcional)" htmlFor={`option-sku-${index}`}>
                            <input
                              id={`option-sku-${index}`}
                              className="field-input"
                              value={option.sku}
                              onChange={(event) => setOption(index, 'sku', event.target.value)}
                              maxLength={60}
                            />
                          </Field>
                        </div>

                        <label className="mt-2 flex items-center gap-2 text-xs font-semibold">
                          <input
                            type="checkbox"
                            checked={option.isActive !== false}
                            onChange={(event) =>
                              setOption(index, 'isActive', event.target.checked)
                            }
                          />
                          Mostrar esta presentación en la tienda
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Section>

            <Section
              title="Imágenes"
              description="La primera imagen principal se usa como portada en listados."
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted">
                  {form.images.length} imagen{form.images.length === 1 ? '' : 'es'} cargada
                  {form.images.length === 1 ? '' : 's'}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="btn-outline px-4 py-2 text-xs"
                    onClick={() => setPickerOpen(true)}
                  >
                    Elegir imágenes
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="hidden"
                    onChange={(event) => {
                      const files = Array.from(event.target.files || []);
                      event.target.value = '';
                      if (files.length) handleFileUpload(files);
                    }}
                  />
                  <button
                    type="button"
                    className="btn-outline px-4 py-2 text-xs"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                  >
                    {uploading ? 'Subiendo...' : 'Subir desde PC'}
                  </button>
                </div>
              </div>

              {uploadError ? (
                <Alert tone="error">{uploadError}</Alert>
              ) : null}

              {form.images.length === 0 ? (
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="mt-4 flex w-full flex-col items-center justify-center rounded-base border-2 border-dashed border-border bg-surface px-6 py-10 text-center transition hover:border-primary"
                >
                  <span className="text-3xl" aria-hidden="true">
                    +
                  </span>
                  <span className="mt-2 text-sm font-semibold">Agregar imágenes</span>
                  <span className="mt-1 text-xs text-muted">
                    Formatos JPG, PNG, WEBP o AVIF de hasta 4 MB.
                  </span>
                </button>
              ) : (
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {form.images.map((image, index) => (
                    <div key={image.publicId} className="overflow-hidden rounded-base border border-border">
                      <div className="relative aspect-square bg-surface">
                        <img
                          src={image.url}
                          alt={image.alt || 'Imagen del producto'}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                        {image.isPrimary ? (
                          <span className="absolute left-2 top-2">
                            <Badge tone="success">Principal</Badge>
                          </span>
                        ) : null}
                      </div>
                      <div className="space-y-2 p-3">
                        <input
                          className="field-input px-3 py-2 text-xs"
                          value={image.alt}
                          onChange={(event) => setImageAlt(image.publicId, event.target.value)}
                          placeholder="Texto alternativo"
                          maxLength={180}
                          required
                        />
                        <div className="flex flex-wrap gap-1">
                          <button
                            type="button"
                            className="rounded-full border border-border px-2 py-1 text-[10px] font-bold uppercase tracking-wide transition hover:border-primary hover:text-primary"
                            onClick={() => setPrimaryImage(image.publicId)}
                            disabled={image.isPrimary}
                          >
                            Principal
                          </button>
                          <button
                            type="button"
                            className="rounded-full border border-border px-2 py-1 text-[10px] font-bold uppercase tracking-wide transition hover:border-primary hover:text-primary"
                            onClick={() => moveImage(index, -1)}
                            disabled={index === 0}
                          >
                            ←
                          </button>
                          <button
                            type="button"
                            className="rounded-full border border-border px-2 py-1 text-[10px] font-bold uppercase tracking-wide transition hover:border-primary hover:text-primary"
                            onClick={() => moveImage(index, 1)}
                            disabled={index === form.images.length - 1}
                          >
                            →
                          </button>
                          <button
                            type="button"
                            className="ml-auto rounded-full border border-border px-2 py-1 text-[10px] font-bold uppercase tracking-wide transition hover:border-error hover:text-error"
                            onClick={() => removeImage(image.publicId)}
                          >
                            Quitar
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Section>

            <Section title="Preguntas frecuentes" description="Opcional. Se muestran en la ficha del producto.">
              <div className="space-y-3">
                {form.faqs.map((faq, index) => (
                  <div key={index} className="rounded-base border border-border p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold uppercase tracking-wide text-muted">
                        Pregunta {index + 1}
                      </p>
                      <button
                        type="button"
                        className="text-xs font-semibold text-error"
                        onClick={() => removeFaq(index)}
                      >
                        Quitar
                      </button>
                    </div>
                    <input
                      className="field-input mt-2"
                      placeholder="¿Cómo se envía el alimento fraccionado?"
                      value={faq.question}
                      onChange={(event) => setFaq(index, 'question', event.target.value)}
                      maxLength={240}
                    />
                    <textarea
                      className="field-input mt-2 min-h-20"
                      placeholder="Respuesta"
                      value={faq.answer}
                      onChange={(event) => setFaq(index, 'answer', event.target.value)}
                      maxLength={2000}
                    />
                  </div>
                ))}

                <button type="button" className="btn-outline px-4 py-2 text-xs" onClick={addFaq}>
                  Agregar pregunta
                </button>
              </div>
            </Section>

            <Section title="SEO" description="Título y descripción para buscadores. Podés dejarlo vacío para usar el nombre del producto.">
              <div className="grid gap-4">
                <div className="rounded-base border border-accent/30 bg-accent/5 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold">Generar descripción y SEO con IA</p>
                      <p className="mt-1 max-w-xl text-xs text-muted">
                        Busca información real del producto en internet y completa la descripción
                        corta, la descripción HTML y los campos SEO. Revisá el resultado antes de
                        guardar.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn-primary px-4 py-2 text-xs"
                      onClick={generateProductAi}
                      disabled={aiLoading || !form.name.trim()}
                    >
                      {aiLoading ? 'Buscando y generando...' : 'Buscar y generar'}
                    </button>
                  </div>

                  <div className="mt-4">
                    <Field
                      label="Instrucciones para la IA (opcional)"
                      htmlFor="aiPrompt"
                      hint="Por ejemplo: enfatizá que es sin granos o mantené un tono más técnico."
                    >
                      <textarea
                        id="aiPrompt"
                        className="field-input min-h-20"
                        value={aiPrompt}
                        onChange={(event) => setAiPrompt(event.target.value)}
                        maxLength={1000}
                        placeholder="Indicaciones adicionales para la redacción..."
                      />
                    </Field>
                  </div>

                  {aiError ? (
                    <div className="mt-3">
                      <Alert tone="error">{aiError}</Alert>
                    </div>
                  ) : null}

                  {aiNotice ? (
                    <div className="mt-3">
                      <Alert tone={aiNoticeTone}>{aiNotice}</Alert>
                    </div>
                  ) : null}

                  {aiSources.length ? (
                    <div className="mt-3 text-xs text-muted">
                      <p className="font-bold text-foreground">Fuentes consultadas</p>
                      <ul className="mt-1 space-y-1">
                        {aiSources.map((source) => (
                          <li key={source.url}>
                            <a
                              href={source.url}
                              target="_blank"
                              rel="noreferrer"
                              className="underline hover:text-primary"
                            >
                              {source.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>

                <Field label="Meta título" htmlFor="metaTitle" error={fieldError('seo.metaTitle')}>
                  <input
                    id="metaTitle"
                    className="field-input"
                    value={form.seo.metaTitle}
                    onChange={(event) => setSeo('metaTitle', event.target.value)}
                    maxLength={70}
                  />
                </Field>
                <Field
                  label="Meta descripción"
                  htmlFor="metaDescription"
                  error={fieldError('seo.metaDescription')}
                >
                  <textarea
                    id="metaDescription"
                    className="field-input min-h-20"
                    value={form.seo.metaDescription}
                    onChange={(event) => setSeo('metaDescription', event.target.value)}
                    maxLength={180}
                  />
                </Field>
                <Field
                  label="URL canónica"
                  htmlFor="canonical"
                  hint="Opcional. Debe ser una URL absoluta."
                  error={fieldError('seo.canonical')}
                >
                  <input
                    id="canonical"
                    className="field-input"
                    value={form.seo.canonical}
                    onChange={(event) => setSeo('canonical', event.target.value)}
                    maxLength={500}
                  />
                </Field>
                <label className="flex items-center gap-3 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={form.seo.noindex}
                    onChange={(event) => setSeo('noindex', event.target.checked)}
                  />
                  No indexar en buscadores
                </label>
              </div>
            </Section>
          </div>

          <div className="space-y-6">
            <Section title="Publicación">
              <div className="grid gap-4">
                <Field label="Estado" htmlFor="status" error={fieldError('status')}>
                  <select
                    id="status"
                    className="field-input"
                    value={form.status}
                    onChange={(event) => setField('status', event.target.value)}
                  >
                    {PRODUCT_STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </Field>
                <label className="flex items-center gap-3 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(event) => setField('isFeatured', event.target.checked)}
                  />
                  Destacar en el home
                </label>
                <label className="flex items-start gap-3 rounded-base border border-border bg-surface p-3 text-sm font-semibold">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={form.subscriptionOnly}
                    onChange={(event) => setField('subscriptionOnly', event.target.checked)}
                  />
                  <span>
                    Producto exclusivo para suscripciones
                    <span className="mt-0.5 block text-xs font-normal leading-5 text-muted">
                      No se muestra en el catálogo normal ni se puede comprar suelto. Aparece
                      primero al armar una suscripción personalizada.
                    </span>
                  </span>
                </label>
                <Field
                  label="Orden"
                  htmlFor="order"
                  hint="Orden manual secundario. Para ordenar arrastrando, usá Catálogo → Ordenar."
                  error={fieldError('order')}
                >
                  <input
                    id="order"
                    type="number"
                    min="0"
                    step="1"
                    className="field-input"
                    value={form.order}
                    onChange={(event) => setField('order', event.target.value)}
                  />
                </Field>
              </div>
            </Section>

            <Section title="Clasificación">
              <div className="grid gap-4">
                <Field label="Categoría" htmlFor="category" error={fieldError('category')}>
                  <select
                    id="category"
                    className="field-input"
                    value={form.category}
                    onChange={(event) => setField('category', event.target.value)}
                  >
                    <option value="">Sin categoría</option>
                    {options.categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.parent?.name ? `${category.parent.name} / ` : ''}
                        {category.name}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Marca" htmlFor="brand" error={fieldError('brand')}>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <select
                      id="brand"
                      className="field-input min-w-0 flex-1"
                      value={form.brand}
                      onChange={(event) => {
                        setField('brand', event.target.value);
                        setBrandNotice('');
                      }}
                    >
                      <option value="">Sin marca</option>
                      {options.brands.map((brand) => (
                        <option key={brand.id} value={brand.id}>
                          {brand.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn-outline shrink-0 px-4 py-2 text-xs"
                      onClick={openBrandModal}
                    >
                      + Nueva marca
                    </button>
                  </div>
                  {brandNotice ? (
                    <div className="mt-2">
                      <Alert tone="success">{brandNotice}</Alert>
                    </div>
                  ) : null}
                </Field>

                <Field label="Etiquetas" error={fieldError('tags')}>
                  {options.tags.length === 0 ? (
                    <p className="text-sm text-muted">
                      Todavía no hay etiquetas. Podés crearlas desde Catálogo → Etiquetas.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {options.tags.map((tag) => (
                        <label
                          key={tag.id}
                          className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                            form.tags.includes(tag.id)
                              ? 'border-primary bg-primary/5 text-primary'
                              : 'border-border text-muted'
                          }`}
                        >
                          <input
                            type="checkbox"
                            className="sr-only"
                            checked={form.tags.includes(tag.id)}
                            onChange={(event) =>
                              setField(
                                'tags',
                                event.target.checked
                                  ? [...form.tags, tag.id]
                                  : form.tags.filter((id) => id !== tag.id)
                              )
                            }
                          />
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: tag.color || '#fcaf31' }}
                          />
                          {tag.name}
                        </label>
                      ))}
                    </div>
                  )}
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Especie" htmlFor="species" error={fieldError('species')}>
                    <select
                      id="species"
                      className="field-input"
                      value={form.species}
                      onChange={(event) => setField('species', event.target.value)}
                    >
                      {SPECIES_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Etapa" htmlFor="stage" error={fieldError('stage')}>
                    <select
                      id="stage"
                      className="field-input"
                      value={form.stage}
                      onChange={(event) => setField('stage', event.target.value)}
                    >
                      {STAGE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <Field label="Tamaño de raza" htmlFor="breedSize" error={fieldError('breedSize')}>
                  <select
                    id="breedSize"
                    className="field-input"
                    value={form.breedSize}
                    onChange={(event) => setField('breedSize', event.target.value)}
                  >
                    {BREED_SIZE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            </Section>

            <Section title="Inventario y variantes">
              <div className="grid gap-4">
                <Field
                  label="Peso (kg)"
                  htmlFor="weightKg"
                  hint="Peso del producto para el cálculo de envío."
                  error={fieldError('weightKg')}
                >
                  <input
                    id="weightKg"
                    type="number"
                    min="0"
                    step="0.01"
                    className="field-input"
                    value={form.weightKg}
                    onChange={(event) => setField('weightKg', event.target.value)}
                  />
                </Field>
                <Field
                  label="Grupo de variantes"
                  htmlFor="variantGroup"
                  hint="Ej: royal-canin-adulto. Vincula bolsa cerrada y fraccionado."
                  error={fieldError('variantGroup')}
                >
                  <input
                    id="variantGroup"
                    className="field-input"
                    value={form.variantGroup}
                    onChange={(event) => setField('variantGroup', event.target.value)}
                    maxLength={80}
                  />
                </Field>
              </div>
            </Section>

            <Section
              title="Productos relacionados"
              description="Se muestran como sugerencias en la ficha del producto."
            >
              <Field
                label="Relacionados"
                htmlFor="relatedProducts"
                hint="Mantené Ctrl o Cmd para seleccionar más de uno."
                error={fieldError('relatedProducts')}
              >
                <select
                  id="relatedProducts"
                  multiple
                  className="field-input min-h-40"
                  value={form.relatedProducts}
                  onChange={(event) =>
                    setField(
                      'relatedProducts',
                      Array.from(event.target.selectedOptions, (option) => option.value)
                    )
                  }
                >
                  {options.products
                    .filter((product) => String(product.id) !== String(productId || ''))
                    .map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                      </option>
                    ))}
                </select>
              </Field>
            </Section>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
          <Link href="/admin/catalogo" className="btn-outline px-4 py-2 text-xs">
            Cancelar
          </Link>
          <button type="submit" className="btn-primary px-4 py-2 text-xs" disabled={saving}>
            {saving ? 'Guardando...' : 'Guardar producto'}
          </button>
        </div>
      </form>

      <MediaPicker
        key={pickerOpen ? 'open' : 'closed'}
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={handleImagesSelected}
        uploadFolder="products"
        multiple
        selected={form.images}
      />

      <Modal
        open={brandModalOpen}
        onClose={() => {
          if (!brandSaving) setBrandModalOpen(false);
        }}
        title="Nueva marca"
        description="Creá la marca sin salir del producto. Quedará seleccionada automáticamente."
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn-outline px-4 py-2 text-xs"
              onClick={() => setBrandModalOpen(false)}
              disabled={brandSaving}
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="brand-form"
              className="btn-primary px-4 py-2 text-xs"
              disabled={brandSaving}
            >
              {brandSaving ? 'Creando...' : 'Crear marca'}
            </button>
          </>
        }
      >
        <form id="brand-form" onSubmit={createBrand} className="space-y-4">
          <Field label="Nombre de la marca" htmlFor="new-brand-name" required>
            <input
              id="new-brand-name"
              className="field-input"
              value={brandForm.name}
              onChange={(event) => setBrandForm({ ...brandForm, name: event.target.value })}
              maxLength={120}
              autoFocus
            />
          </Field>
          <Field
            label="Sitio web (opcional)"
            htmlFor="new-brand-website"
            hint="Podés cargar logo, descripción y SEO después desde Catálogo → Marcas."
          >
            <input
              id="new-brand-website"
              type="url"
              className="field-input"
              placeholder="https://"
              value={brandForm.website}
              onChange={(event) => setBrandForm({ ...brandForm, website: event.target.value })}
            />
          </Field>
          {brandError ? <Alert tone="error">{brandError}</Alert> : null}
        </form>
      </Modal>
    </div>
  );
}
