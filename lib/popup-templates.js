export const POPUP_TEMPLATES = [
  {
    value: 'club',
    label: 'Oferta Club',
    description:
      'Estilo adjunto: panel verde oscuro con oferta gigante, beneficios e imagen de mascota; formulario en panel crema.',
    imageHint:
      'La imagen va abajo a la derecha del panel verde. Recomendado: PNG sin fondo de tu mascota (por ejemplo 800 x 1000 px).',
    offerLabel: 'Oferta gigante (panel verde)',
    offerHint: 'Se muestra en letras grandes doradas. Por ejemplo: 25% OFF.',
    showOfferNote: true,
  },
  {
    value: 'split',
    label: 'Split moderno',
    description:
      'Contenido a la izquierda e imagen a la derecha sobre un panel cálido con acentos naranjas.',
    imageHint:
      'La imagen va en el panel derecho del popup. Ideal foto o PNG sin fondo de tu mascota.',
    offerLabel: 'Sello de oferta (opcional)',
    offerHint: 'Se muestra como un sello sobre la imagen. Por ejemplo: 25% OFF.',
    showOfferNote: false,
  },
  {
    value: 'postal',
    label: 'Postal',
    description:
      'Tarjeta vertical con imagen de portada arriba y el formulario centrado debajo, en tonos verde agua.',
    imageHint:
      'La imagen va arriba, como portada de la postal. Ideal foto horizontal o mascota sin fondo.',
    offerLabel: 'Sello de oferta (opcional)',
    offerHint: 'Se muestra como un sello sobre la portada. Por ejemplo: 25% OFF.',
    showOfferNote: false,
  },
  {
    value: 'flyer',
    label: 'Flyer',
    description:
      'La imagen o flyer ocupa todo el popup y debajo queda una barra compacta para suscribirse.',
    imageHint:
      'El flyer se muestra completo y grande. Subilo en buena calidad (por ejemplo 1080 x 1350 px).',
    offerLabel: 'Etiqueta de oferta (opcional)',
    offerHint: 'Se muestra como una etiqueta sobre el flyer. Por ejemplo: Últimos días.',
    showOfferNote: false,
  },
  {
    value: 'ticket',
    label: 'Ticket de oferta',
    description:
      'Formato cupón con talón troquelado, imagen circular y acentos amarillos y naranjas.',
    imageHint:
      'La imagen va recortada en círculo dentro del talón derecho. Ideal foto centrada o PNG sin fondo.',
    offerLabel: 'Oferta del talón (opcional)',
    offerHint: 'Se muestra debajo de la imagen circular. Por ejemplo: 25% OFF.',
    showOfferNote: false,
  },
];

export const DEFAULT_POPUP_TEMPLATE = 'club';

export function normalizePopupTemplate(value) {
  return POPUP_TEMPLATES.some((template) => template.value === value)
    ? value
    : DEFAULT_POPUP_TEMPLATE;
}

export function getPopupTemplate(value) {
  const normalized = normalizePopupTemplate(value);
  return POPUP_TEMPLATES.find((template) => template.value === normalized) || POPUP_TEMPLATES[0];
}
