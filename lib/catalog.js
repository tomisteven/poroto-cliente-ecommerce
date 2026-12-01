export const PRODUCT_STATUS_OPTIONS = [
  { value: 'activo', label: 'Activo' },
  { value: 'borrador', label: 'Borrador' },
  { value: 'archivado', label: 'Archivado' },
];

export const PRODUCT_TYPE_OPTIONS = [
  { value: 'unit', label: 'Por unidad' },
  { value: 'bulk', label: 'Fraccionado' },
];

export const SPECIES_OPTIONS = [
  { value: 'perro', label: 'Perro' },
  { value: 'gato', label: 'Gato' },
  { value: 'otros', label: 'Otros' },
];

export const STAGE_OPTIONS = [
  { value: 'cachorro', label: 'Cachorro' },
  { value: 'adulto', label: 'Adulto' },
  { value: 'senior', label: 'Senior' },
  { value: 'todas', label: 'Todas las etapas' },
];

export const BREED_SIZE_OPTIONS = [
  { value: 'pequeno', label: 'Pequeño' },
  { value: 'mediano', label: 'Mediano' },
  { value: 'grande', label: 'Grande' },
  { value: 'todas', label: 'Todas las razas' },
];

export const MEDIA_FOLDER_OPTIONS = [
  { value: 'products', label: 'Productos' },
  { value: 'banners', label: 'Banners' },
  { value: 'pages', label: 'Páginas' },
  { value: 'brand', label: 'Marca' },
  { value: 'blog', label: 'Blog' },
  { value: 'subscriptions', label: 'Suscripciones' },
  { value: 'general', label: 'General' },
];

export const STATUS_TONES = {
  activo: 'success',
  borrador: 'warning',
  archivado: 'neutral',
};

export function labelFromOptions(options, value) {
  return options.find((option) => option.value === value)?.label || value || '—';
}

export function mediaFolderLabel(value) {
  return labelFromOptions(MEDIA_FOLDER_OPTIONS, value);
}
