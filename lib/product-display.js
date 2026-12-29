export const PRODUCT_CARD_MODELS = [
  {
    id: 'classic',
    name: 'Clásica',
    description: 'Tarjeta completa con foto grande, descripción, etiquetas y botones. Equilibrada para todo el catálogo.',
  },
  {
    id: 'minimal',
    name: 'Minimalista',
    description: 'Diseño limpio con borde fino y foco en la foto, el nombre y el precio. Ideal para catálogos con muchos productos.',
  },
  {
    id: 'premium',
    name: 'Premium',
    description: 'Tarjeta oscura con detalles dorados y foto enmarcada. Destaca productos y da una imagen más exclusiva.',
  },
  {
    id: 'editorial',
    name: 'Editorial',
    description: 'Foto protagonista y panel superpuesto con sombra suave. Un estilo de vidriera moderna tipo revista.',
  },
];

export const PRODUCT_COLUMN_OPTIONS = [2, 3, 4];

export const DEFAULT_PRODUCT_DISPLAY = {
  cardModel: 'classic',
  mobileColumns: 2,
  desktopColumns: 4,
};

const MODEL_IDS = new Set(PRODUCT_CARD_MODELS.map((model) => model.id));

function normalizeColumns(value, fallback) {
  const columns = Number(value);
  return PRODUCT_COLUMN_OPTIONS.includes(columns) ? columns : fallback;
}

export function normalizeProductDisplay(value) {
  const source = value && typeof value === 'object' ? value : {};
  return {
    cardModel: MODEL_IDS.has(source.cardModel)
      ? source.cardModel
      : DEFAULT_PRODUCT_DISPLAY.cardModel,
    mobileColumns: normalizeColumns(source.mobileColumns, DEFAULT_PRODUCT_DISPLAY.mobileColumns),
    desktopColumns: normalizeColumns(
      source.desktopColumns,
      DEFAULT_PRODUCT_DISPLAY.desktopColumns
    ),
  };
}

export function getProductCardModel(value) {
  return normalizeProductDisplay(value).cardModel;
}

const MOBILE_COLUMN_CLASSES = {
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
};

const DESKTOP_COLUMN_CLASSES = {
  2: 'lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
};

const MOBILE_GAP_CLASSES = {
  2: 'gap-3 sm:gap-4',
  3: 'gap-2.5 sm:gap-3 lg:gap-4',
  4: 'gap-2 sm:gap-3 lg:gap-4',
};

export function getProductGridClasses(value) {
  const display = normalizeProductDisplay(value);
  return `${MOBILE_COLUMN_CLASSES[display.mobileColumns]} ${DESKTOP_COLUMN_CLASSES[display.desktopColumns]} ${MOBILE_GAP_CLASSES[display.mobileColumns]}`;
}
