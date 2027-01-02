// Recorta el producto a los campos que usan las tarjetas, la compra rápida y
// el selector de compra. Así no se serializan hacia componentes cliente la
// descripción HTML larga, el SEO ni las FAQ, que no se muestran ahí.

function slimImage(image) {
  if (!image?.url) return null;
  return {
    url: image.url,
    alt: image.alt || '',
    publicId: image.publicId || '',
  };
}

function slimOption(option = {}) {
  return {
    id: option.id,
    label: option.label || '',
    price: option.price,
    stock: option.stock ?? null,
    sku: option.sku || '',
    weightKg: Number(option.weightKg) || 0,
  };
}

export function toCardProduct(product) {
  if (!product) return null;
  const images = (Array.isArray(product.images) ? product.images : [])
    .map(slimImage)
    .filter(Boolean);

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    shortDescription: product.shortDescription || '',
    type: product.type,
    species: product.species,
    stage: product.stage,
    breedSize: product.breedSize,
    category: product.category
      ? { id: product.category.id, name: product.category.name, slug: product.category.slug }
      : null,
    categories: (Array.isArray(product.categories) ? product.categories : [])
      .map((category) => (category?.id ? { id: category.id } : null))
      .filter(Boolean),
    brand: product.brand ? { id: product.brand.id, name: product.brand.name } : null,
    images,
    image: slimImage(product.image) || images[0] || null,
    price: product.price,
    offerPrice: product.offerPrice,
    onOffer: Boolean(product.onOffer),
    pricePerKg: product.pricePerKg,
    saleByKg: Boolean(product.saleByKg),
    effectivePrice: product.effectivePrice,
    priceUpdatedDate: product.priceUpdatedDate,
    stock: product.stock,
    inStock: Boolean(product.inStock),
    options: (Array.isArray(product.options) ? product.options : []).map(slimOption),
    hasOptions: Boolean(product.hasOptions),
    priceFrom: Boolean(product.priceFrom),
    weightKg: product.weightKg,
    sku: product.sku || '',
  };
}

export function toPurchaseProduct(product) {
  if (!product) return null;
  return {
    ...toCardProduct(product),
    stockKg: product.stockKg,
    bulkMinKg: product.bulkMinKg,
    bulkStepKg: product.bulkStepKg,
    bulkMinAmount: product.bulkMinAmount,
  };
}
