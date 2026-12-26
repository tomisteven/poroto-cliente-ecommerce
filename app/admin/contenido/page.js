'use client';

import { useEffect, useRef, useState } from 'react';
import MediaPicker from '@/components/admin/media-picker';
import VideoUpload from '@/components/admin/video-upload';
import {
  Alert,
  Badge,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  Pagination,
  Spinner,
} from '@/components/admin/ui';
import { apiFetch } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/format';
import { getPopupTemplate, normalizePopupTemplate, POPUP_TEMPLATES } from '@/lib/popup-templates';

function PopupTemplateThumb({ template }) {
  if (template === 'club') {
    return (
      <div className="flex h-16 w-full overflow-hidden rounded-lg border border-border bg-[#fbf5e8]">
        <div className="flex w-1/2 flex-col justify-between bg-[#0d3b2b] p-1.5">
          <div className="space-y-0.5">
            <div className="h-1 w-5 rounded bg-white/70" />
            <div className="h-2.5 w-10 rounded-sm bg-[#f5b942]" />
            <div className="h-1 w-8 rounded bg-white/45" />
          </div>
          <div className="space-y-0.5">
            <div className="h-0.5 w-7 rounded bg-[#f5b942]" />
            <div className="h-0.5 w-6 rounded bg-white/50" />
          </div>
        </div>
        <div className="flex w-1/2 flex-col justify-center gap-1 p-1.5">
          <div className="h-1.5 w-10 rounded-full bg-[#b4532a]" />
          <div className="h-2 w-14 rounded-sm bg-[#143c2d]" />
          <div className="h-2 w-10 rounded-sm bg-[#a84a25]/70" />
          <div className="mt-1 h-2.5 w-full rounded bg-[#f5b942]" />
        </div>
      </div>
    );
  }
  if (template === 'split') {
    return (
      <div className="flex h-16 w-full overflow-hidden rounded-lg border border-border bg-white">
        <div className="flex w-[58%] flex-col justify-center gap-1 p-1.5">
          <div className="h-1.5 w-8 rounded-full bg-brand-orange/25" />
          <div className="h-2 w-full rounded-sm bg-brand-ink/80" />
          <div className="h-1 w-10 rounded bg-muted/40" />
          <div className="mt-1 flex gap-1">
            <div className="h-2.5 flex-1 rounded-full border border-brand-ink/15" />
            <div className="h-2.5 w-8 rounded-full bg-brand-orange" />
          </div>
        </div>
        <div className="flex w-[42%] items-center justify-center bg-[#ffd09a]">
          <div className="h-8 w-8 rounded-full bg-white/60" />
        </div>
      </div>
    );
  }
  if (template === 'postal') {
    return (
      <div className="flex h-16 w-full flex-col overflow-hidden rounded-lg border border-border bg-white">
        <div className="flex h-7 items-center justify-center bg-brand-teal">
          <div className="h-4 w-4 rounded-full bg-white/50" />
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-0.5 bg-white px-2">
          <div className="h-1.5 w-16 rounded-sm bg-brand-ink/80" />
          <div className="h-1 w-12 rounded bg-muted/40" />
          <div className="mt-0.5 h-2 w-20 rounded bg-brand-teal" />
        </div>
      </div>
    );
  }
  if (template === 'flyer') {
    return (
      <div className="flex h-16 w-full flex-col overflow-hidden rounded-lg border border-border bg-white">
        <div className="relative flex flex-1 items-center justify-center bg-[#ffe6c7]">
          <div className="h-6 w-10 rotate-[-4deg] rounded bg-brand-orange/80" />
        </div>
        <div className="flex items-center gap-1 border-t border-border bg-white p-1.5">
          <div className="h-2.5 flex-1 rounded border border-brand-ink/15" />
          <div className="h-2.5 w-8 rounded bg-brand-orange" />
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-16 w-full overflow-hidden rounded-lg border border-border bg-[#fffdf8]">
      <div className="flex w-[64%] flex-col justify-center gap-1 p-1.5">
        <div className="h-1.5 w-8 rounded-full bg-brand-orange/25" />
        <div className="h-2 w-full rounded-sm bg-brand-ink/80" />
        <div className="h-1 w-9 rounded bg-muted/40" />
        <div className="mt-1 flex gap-1">
          <div className="h-2.5 flex-1 rounded border border-brand-ink/15" />
          <div className="h-2.5 w-8 rounded bg-brand-ink" />
        </div>
      </div>
      <div className="flex w-[36%] flex-col items-center justify-center gap-1 border-l-2 border-dashed border-brand-ink/15 bg-[#ffd23f]">
        <div className="h-6 w-6 rounded-full border-2 border-white bg-white/60" />
        <div className="h-1.5 w-6 rounded bg-brand-ink/70" />
      </div>
    </div>
  );
}

const TABS = [
  {
    key: 'home',
    label: 'Inicio',
    description: 'Define qué bloques aparecen en la página de inicio y en qué orden.',
    endpoint: '/api/admin/content/home',
    paginated: false,
    titleField: 'name',
    subtitleField: 'type',
  },
  {
    key: 'pages',
    label: 'Páginas',
    description: 'Páginas institucionales como Quiénes somos, Envíos o Términos y condiciones.',
    endpoint: '/api/admin/content/pages',
    titleField: 'title',
    subtitleField: 'slug',
  },
  {
    key: 'posts',
    label: 'Blog',
    description: 'Artículos y novedades que se publican en el blog.',
    endpoint: '/api/admin/content/posts',
    titleField: 'title',
    subtitleField: 'slug',
  },
  {
    key: 'faqs',
    label: 'Preguntas frecuentes',
    description: 'Preguntas que se muestran en la página de preguntas frecuentes y usa el asistente con IA.',
    endpoint: '/api/admin/content/faqs',
    titleField: 'question',
    subtitleField: 'category',
  },
  {
    key: 'banners',
    label: 'Banners',
    description: 'Portada, anuncios y franjas promocionales del sitio.',
    endpoint: '/api/admin/content/banners',
    titleField: 'name',
    subtitleField: 'position',
  },
  {
    key: 'coupons',
    label: 'Cupones',
    description: 'Descuentos que los clientes ingresan en el checkout.',
    endpoint: '/api/admin/content/coupons',
    titleField: 'code',
    subtitleField: 'description',
  },
  {
    key: 'menus',
    label: 'Menús',
    description: 'Enlaces del header y footer. Las categorías del catálogo se agregan solas al menú principal.',
    endpoint: '/api/admin/content/menus',
    paginated: false,
    titleField: 'name',
    subtitleField: 'location',
  },
  {
    key: 'redirects',
    label: 'Redirecciones',
    description: 'Redirige una URL vieja hacia una nueva dirección.',
    endpoint: '/api/admin/content/redirects',
    titleField: 'from',
    subtitleField: 'to',
  },
];

const HOME_TYPE_OPTIONS = [
  { value: 'hero', label: 'Portada principal', description: 'Muestra el banner principal. Se edita desde la pestaña Banners.' },
  { value: 'benefits', label: 'Beneficios', description: 'Tarjetas cortas con envío, retiro, medios de pago o asesoramiento.' },
  { value: 'howToBuy', label: 'Cómo comprar (pasos)', description: 'Explica en 3 pasos simples cómo hacer un pedido en la tienda.' },
  { value: 'featuredCategories', label: 'Categorías destacadas', description: 'Grilla de categorías del catálogo. Si no elegís, se muestran las principales.' },
  { value: 'featuredProducts', label: 'Productos destacados', description: 'Productos marcados como destacados en el catálogo.' },
  { value: 'offers', label: 'Ofertas', description: 'Productos con precio de oferta vigente.' },
  { value: 'newProducts', label: 'Novedades', description: 'Últimos productos activos del catálogo.' },
  { value: 'subscriptionSpotlight', label: 'Suscripción destacada (arriba)', description: 'Banner grande para promocionar la Suscripción al Club Poroto debajo de la portada.' },
  { value: 'subscriptionPlans', label: 'Suscripción al Club Poroto', description: 'Muestra los planes activos de Suscripción al Club Poroto como tarjetas destacadas.' },
  { value: 'brands', label: 'Marcas', description: 'Grilla de marcas activas.' },
  { value: 'midBanner', label: 'Banner intermedio', description: 'Banner promocional. Se edita desde Banners con posición "listing".' },
  { value: 'textImage', label: 'Texto con imagen', description: 'Bloque libre con título, texto, imagen y botón.' },
  { value: 'kineticText', label: 'Texto destacado', description: 'Título grande con texto de apoyo.' },
  { value: 'marquee', label: 'Marquee de textos', description: 'Franja infinita con varios textos, ideal para beneficios o promesas de marca.' },
  { value: 'testimonials', label: 'Testimonios', description: 'Opiniones de clientes para generar confianza.' },
  { value: 'faqs', label: 'Preguntas frecuentes', description: 'Toma las preguntas cargadas en la pestaña Preguntas frecuentes.' },
  { value: 'map', label: 'Información para visitarnos', description: 'Dirección, horarios y mapa. Los datos se editan en Configuración > Negocio.' },
  { value: 'newsletter', label: 'Newsletter', description: 'Bloque para que los clientes se suscriban a ofertas y novedades.' },
];
const HOME_TYPE_LABELS = Object.fromEntries(HOME_TYPE_OPTIONS.map((option) => [option.value, option.label]));
const BANNER_POSITIONS = ['hero', 'announcement', 'category', 'listing', 'cart', 'popup'];
const BANNER_POSITION_LABELS = {
  hero: 'Portada principal',
  announcement: 'Barra superior (anuncios)',
  category: 'Categoría',
  listing: 'Listado / banner intermedio',
  cart: 'Carrito',
  popup: 'Popup',
};
const BANNER_POSITION_HINTS = {
  hero: 'Portada principal con plantilla fija. Solo elegís la plantilla, subís la foto y editás los textos.',
  announcement: 'Mensaje corto en la barra superior. Si cargás varios, rotan automáticamente. También podés cargar frases sueltas en Configuración → Anuncios.',
  category: 'Banner dentro de una categoría.',
  listing: 'Banner intermedio en listados o home.',
  cart: 'Mensaje dentro del carrito.',
  popup: 'Ventana emergente con formulario para captar emails y enviar ofertas.',
};
const HERO_TEMPLATES = [
  {
    value: 'onda',
    label: 'Onda suave',
    description: 'Foto con forma orgánica a la derecha, texto a la izquierda y sello circular.',
  },
  {
    value: 'bloques',
    label: 'Bloques',
    description: 'Tarjeta blanca a la izquierda y foto enmarcada a la derecha sobre fondo suave.',
  },
  {
    value: 'editorial',
    label: 'Editorial',
    description: 'Foto en arco a la izquierda y texto con beneficios numerados a la derecha.',
  },
  {
    value: 'impacto',
    label: 'Impacto naranja',
    description: 'Fondo naranja con letras blancas y foto destacada a la derecha.',
  },
  {
    value: 'animal-onda',
    label: 'Onda animal',
    cutout: true,
    description: 'PNG sin fondo de tu mascota sobre un paisaje orgánico con estilo de referencia.',
  },
  {
    value: 'animal-circulo',
    label: 'Círculo pop',
    cutout: true,
    description: 'PNG sin fondo de tu mascota sobre un gran círculo amarillo con anillos y detalles.',
  },
  {
    value: 'animal-escenario',
    label: 'Escenario',
    cutout: true,
    description: 'PNG sin fondo de tu mascota sobre un arco pastel con podio y confeti.',
  },
];
const HERO_TEMPLATE_LABELS = Object.fromEntries(
  HERO_TEMPLATES.map((template) => [template.value, template.label])
);

function normalizeHeroHighlights(highlights) {
  const list = Array.isArray(highlights) ? highlights : [];
  return [0, 1, 2].map((index) => ({
    title: list[index]?.title || '',
    text: list[index]?.text || '',
  }));
}

function TemplateThumb({ template }) {
  if (template === 'animal-onda') {
    return (
      <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-brand-ink/10 bg-brand-cream">
        <span className="absolute left-2 top-3 h-1 w-6 rounded bg-brand-ink/70" />
        <span className="absolute left-2 top-5 h-1.5 w-7 rounded bg-brand-orange" />
        <span className="absolute left-2 bottom-3 h-1 w-5 rounded bg-brand-ink/25" />
        <span className="absolute right-1.5 top-2 h-12 w-9 rounded-[45%_55%_48%_52%/52%_44%_56%_48%] bg-brand-teal/40" />
        <span className="absolute bottom-2 right-3 h-5 w-5 rounded-full bg-brand-sun" />
      </span>
    );
  }
  if (template === 'animal-circulo') {
    return (
      <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-brand-ink/10 bg-white">
        <span className="absolute left-2 top-3 h-1 w-6 rounded bg-brand-ink/70" />
        <span className="absolute left-2 top-5 h-1.5 w-7 rounded bg-brand-coral" />
        <span className="absolute left-2 bottom-3 h-1 w-5 rounded bg-brand-ink/25" />
        <span className="absolute right-2 top-2 h-12 w-12 rounded-full bg-brand-sun" />
        <span className="absolute right-5 bottom-2 h-5 w-5 rounded-full bg-brand-orange/80" />
      </span>
    );
  }
  if (template === 'animal-escenario') {
    return (
      <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-brand-ink/10 bg-brand-lilac">
        <span className="absolute left-3 top-2 h-12 w-9 rounded-t-[1.8rem] rounded-b-md bg-brand-mint" />
        <span className="absolute bottom-2 left-4 h-2 w-7 rounded-full bg-brand-teal/35" />
        <span className="absolute right-2 top-4 h-1 w-6 rounded bg-brand-ink/70" />
        <span className="absolute right-2 top-6 h-1.5 w-7 rounded bg-brand-teal" />
        <span className="absolute right-2 bottom-3 h-1 w-5 rounded bg-brand-ink/25" />
      </span>
    );
  }
  if (template === 'bloques') {
    return (
      <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-brand-ink/10 bg-brand-cream">
        <span className="absolute left-2 top-2 h-10 w-10 rounded-md bg-white shadow-sm" />
        <span className="absolute left-3.5 top-4 h-1 w-5 rounded bg-brand-ink/70" />
        <span className="absolute left-3.5 top-6 h-1 w-4 rounded bg-brand-orange" />
        <span className="absolute right-2 top-2 h-12 w-8 rotate-3 rounded-md bg-brand-orange" />
      </span>
    );
  }
  if (template === 'editorial') {
    return (
      <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-brand-ink/10 bg-brand-mint">
        <span className="absolute left-3 top-2 h-12 w-8 rounded-t-[1.5rem] bg-white shadow-sm" />
        <span className="absolute left-[18px] top-4 h-1 w-5 rounded bg-brand-orange" />
        <span className="absolute right-2 top-4 h-1 w-7 rounded bg-brand-ink/70" />
        <span className="absolute right-2 top-7 h-1 w-6 rounded bg-brand-ink/30" />
        <span className="absolute right-2 top-10 h-1 w-5 rounded bg-brand-ink/30" />
      </span>
    );
  }
  if (template === 'impacto') {
    return (
      <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-brand-ink/10 bg-brand-orange">
        <span className="absolute left-2 top-3 h-1.5 w-8 rounded bg-white" />
        <span className="absolute left-2 top-6 h-1.5 w-6 rounded bg-white/70" />
        <span className="absolute left-2 bottom-3 h-2 w-7 rounded-full bg-white" />
        <span className="absolute right-2 top-2 h-12 w-8 rounded-lg border-2 border-white bg-brand-sun/80" />
      </span>
    );
  }
  return (
    <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-brand-ink/10 bg-brand-cream">
      <span className="absolute left-2 top-3 h-1 w-7 rounded bg-brand-ink/70" />
      <span className="absolute left-2 top-5 h-2 w-8 rounded bg-brand-orange" />
      <span className="absolute left-2 bottom-3 h-1 w-6 rounded bg-brand-ink/25" />
      <span className="absolute right-1 top-1 h-14 w-10 rounded-l-[2rem] bg-brand-sun" />
    </span>
  );
}
const BENEFIT_ICONS = [
  ['truck', 'Envío'],
  ['store', 'Retiro en local'],
  ['shield', 'Compra segura'],
  ['leaf', 'Asesoramiento'],
  ['paw', 'Mascotas'],
  ['card', 'Medios de pago'],
];
const CONTENT_STATUS = [['borrador', 'Borrador'], ['publicado', 'Publicado']];

function defaultHomeContent(type) {
  switch (type) {
    case 'benefits':
      return {
        items: [
          { icon: 'truck', title: 'Envío a domicilio', text: 'Calculamos el costo según tu zona.' },
          { icon: 'store', title: 'Retiro en local', text: 'Sin costo, coordinamos el horario.' },
          { icon: 'shield', title: 'Compra segura', text: 'Mercado Pago, transferencia o efectivo.' },
          { icon: 'leaf', title: 'Asesoramiento', text: 'Te ayudamos a elegir el alimento.' },
        ],
      };
    case 'howToBuy':
      return {
        eyebrow: 'Comprar es muy fácil',
        title: 'Hacé tu pedido en 3 pasos',
        text: 'Elegí lo que necesitás y coordinamos el pago y la entrega.',
        items: [
          {
            icon: 'cart',
            title: 'Elegí tus productos',
            text: 'Alimento por kilo o en bolsa, piedras sanitarias, snacks y accesorios. Sumá todo al carrito.',
          },
          {
            icon: 'store',
            title: 'Completá tus datos',
            text: 'Ingresá tus datos y elegí envío a domicilio o retiro sin costo en el local.',
          },
          {
            icon: 'chat',
            title: 'Confirmá por WhatsApp',
            text: 'Te enviamos el resumen del pedido y coordinamos el pago y la entrega por WhatsApp.',
          },
        ],
      };
    case 'featuredCategories':
      return { title: 'Encontrá lo que buscás', limit: 8, categorySlugs: [] };
    case 'featuredProducts':
      return { title: 'Destacados', limit: 8 };
    case 'offers':
      return { title: 'Ofertas de la semana', limit: 8 };
    case 'newProducts':
      return { title: 'Novedades', limit: 8 };
    case 'subscriptionSpotlight':
      return {
        eyebrow: 'Suscripción al Club Poroto',
        title: 'Suscripción mensual: recibí tu BOX todas las semanas',
        text: 'Un BOX por semana en la puerta de tu casa: 4 entregas al mes con precio mensual. Ideal para tener siempre a mano las piedritas, la comida y los accesorios de tu gato.',
      };
    case 'subscriptionPlans':
      return {
        title: 'Suscripción al Club Poroto',
        text: 'Un BOX por semana en tu puerta: 4 entregas al mes con precio mensual.',
        limit: 4,
      };
    case 'brands':
      return { title: 'Marcas que trabajamos' };
    case 'textImage':
      return { title: '', text: '', image: null, buttonText: '', link: '' };
    case 'kineticText':
      return {
        eyebrow: 'Nueva colección',
        title: 'Cada mascota tiene su ritmo',
        text: 'Elegí alimento, arena y snacks con la frecuencia que necesitás.',
      };
    case 'marquee':
      return {
        items: [
          'Envío a domicilio',
          'Retiro en local',
          'Alimento por kilo',
          'Asesoramiento personalizado',
          'Suscripciones con descuento',
        ],
        speed: 28,
        direction: 'left',
        theme: 'dark',
      };
    case 'testimonials':
      return { title: 'Lo que dicen nuestros clientes', items: [] };
    case 'faqs':
      return {
        title: 'Preguntas frecuentes',
        text: 'Reunimos las dudas más comunes para que puedas comprar con seguridad.',
        limit: 6,
      };
    case 'map':
      return {
        title: 'Te esperamos en el local',
        text: 'Podés retirar tu pedido sin costo o pasar a conocer nuestros productos.',
        showHours: true,
      };
    case 'newsletter':
      return {
        title: 'Ofertas y consejos, directo a tu correo',
        text: 'Sumate gratis para recibir beneficios exclusivos para tu mascota.',
        buttonText: 'Quiero recibir ofertas',
      };
    default:
      return {};
  }
}

function emptyForm(tab) {
  switch (tab) {
    case 'pages':
      return { title: '', slug: '', excerpt: '', content: '', status: 'borrador', showInFooter: true, order: 0, coverImage: null, seo: { metaTitle: '', metaDescription: '', noindex: false } };
    case 'posts':
      return { title: '', slug: '', excerpt: '', content: '', status: 'borrador', categoriesText: '', tagsText: '', readingMinutes: 0, coverImage: null, seo: { metaTitle: '', metaDescription: '', noindex: false } };
    case 'faqs':
      return { question: '', answer: '', category: 'General', order: 0, isActive: true };
    case 'banners':
      return { name: '', position: 'hero', template: 'onda', title: '', titleHighlight: '', popupTemplate: 'club', popupOffer: '', popupOfferNote: '', subtitle: '', text: '', badgeText: '', highlights: normalizeHeroHighlights([]), link: '', buttonText: '', order: 0, rotationSeconds: 5, darkOverlay: true, isActive: true, imageDesktop: null, imageMobile: null, videoDesktop: null, videoMobile: null, titleEffect: 'none', maskBackdrop: 'video', maskBackdropOpacity: 100, maskBackdropBlur: 24, maskBackdropFit: 'cover', maskBackdropColor: '#111111', maskGradientFrom: '#1f2937', maskGradientTo: '#000000', maskGradientAngle: 180, maskOverlayOpacity: 25, maskMediaOpacity: 100, maskOutlineEnabled: true, maskOutlineColor: '#ffffff', maskOutlineWidth: 8, popupFrequencyDays: 7, isDismissible: true };
    case 'coupons':
      return { code: '', description: '', type: 'percent', value: 10, minPurchase: 0, maxUses: 0, perUserLimit: 0, appliesTo: 'all', isActive: true };
    case 'menus':
      return { name: '', location: 'header', isActive: true, items: [] };
    case 'redirects':
      return { from: '', to: '', statusCode: 301, isActive: true };
    case 'home':
    default:
      return { name: '', type: 'hero', order: 0, isActive: true, status: 'publicado', content: {} };
  }
}

function toForm(tab, item) {
  const base = emptyForm(tab);
  switch (tab) {
    case 'pages':
      return { ...base, ...item, seo: { ...base.seo, ...(item.seo || {}) } };
    case 'posts':
      return {
        ...base,
        ...item,
        categoriesText: (item.categories || []).join(', '),
        tagsText: (item.tags || []).join(', '),
        seo: { ...base.seo, ...(item.seo || {}) },
      };
    case 'faqs':
      return { ...base, ...item };
    case 'banners':
      return {
        ...base,
        ...item,
        template: item.template || 'onda',
        titleHighlight: item.titleHighlight || '',
        badgeText: item.badgeText || '',
        highlights: normalizeHeroHighlights(item.highlights),
        popupTemplate: normalizePopupTemplate(item.popupTemplate),
        popupOffer: item.popupOffer || '',
        popupOfferNote: item.popupOfferNote || '',
        popupFrequencyDays: item.popupFrequencyDays ?? 7,
        isDismissible: item.isDismissible !== false,
      };
    case 'coupons':
      return { ...base, ...item };
    case 'menus':
      return { ...base, ...item, items: Array.isArray(item.items) ? item.items : [] };
    case 'redirects':
      return { ...base, ...item };
    case 'home':
    default: {
      const content = { ...defaultHomeContent(item.type), ...(item.content || {}) };
      return { ...base, ...item, content };
    }
  }
}

function toPayload(tab, form) {
  switch (tab) {
    case 'pages':
      return {
        title: form.title,
        slug: form.slug,
        excerpt: form.excerpt,
        content: form.content,
        status: form.status,
        showInFooter: form.showInFooter,
        order: Number(form.order) || 0,
        coverImage: form.coverImage || null,
        seo: form.seo,
      };
    case 'posts':
      return {
        title: form.title,
        slug: form.slug,
        excerpt: form.excerpt,
        content: form.content,
        status: form.status,
        readingMinutes: Number(form.readingMinutes) || 0,
        coverImage: form.coverImage || null,
        categories: form.categoriesText.split(',').map((value) => value.trim()).filter(Boolean),
        tags: form.tagsText.split(',').map((value) => value.trim()).filter(Boolean),
        seo: form.seo,
      };
    case 'faqs':
      return {
        question: form.question,
        answer: form.answer,
        category: form.category,
        order: Number(form.order) || 0,
        isActive: form.isActive,
      };
    case 'banners': {
      const isHero = form.position === 'hero';
      const rawPopupFrequency = Number(form.popupFrequencyDays);
      const popupFrequencyDaysValue = Number.isFinite(rawPopupFrequency)
        ? Math.max(0, Math.min(365, Math.round(rawPopupFrequency)))
        : 7;
      return {
        name: form.name,
        position: form.position,
        template: form.template || 'onda',
        title: form.title || '',
        titleHighlight: form.titleHighlight || '',
        subtitle: form.subtitle || '',
        text: form.text || '',
        badgeText: form.badgeText || '',
        popupTemplate: normalizePopupTemplate(form.popupTemplate),
        popupOffer: String(form.popupOffer || '').trim(),
        popupOfferNote: String(form.popupOfferNote || '').trim(),
        highlights: normalizeHeroHighlights(form.highlights).map((item) => ({
          title: item.title || '',
          text: item.text || '',
        })),
        link: form.link || '',
        buttonText: form.buttonText || '',
        order: Number(form.order) || 0,
        rotationSeconds: Math.min(60, Math.max(1, Number(form.rotationSeconds) || 2)),
        isActive: form.isActive,
        imageDesktop: form.imageDesktop || null,
        imageMobile: isHero ? null : form.imageMobile || null,
        videoDesktop: isHero ? null : form.videoDesktop || null,
        videoMobile: isHero ? null : form.videoMobile || null,
        titleEffect: isHero ? 'none' : form.titleEffect || 'none',
        maskBackdrop: form.maskBackdrop || 'video',
        maskBackdropOpacity: Number(form.maskBackdropOpacity ?? 100),
        maskBackdropBlur: Number(form.maskBackdropBlur ?? 24),
        maskBackdropFit: form.maskBackdropFit || 'cover',
        maskBackdropColor: form.maskBackdropColor || '#111111',
        maskGradientFrom: form.maskGradientFrom || '#1f2937',
        maskGradientTo: form.maskGradientTo || '#000000',
        maskGradientAngle: Number(form.maskGradientAngle ?? 180),
        maskOverlayOpacity: Number(form.maskOverlayOpacity ?? 25),
        maskMediaOpacity: Number(form.maskMediaOpacity ?? 100),
        maskOutlineEnabled: form.maskOutlineEnabled !== false,
        maskOutlineColor: form.maskOutlineColor || '#ffffff',
        maskOutlineWidth: Number(form.maskOutlineWidth ?? 8),
        darkOverlay: isHero ? false : form.darkOverlay !== false,
        popupFrequencyDays: popupFrequencyDaysValue,
        isDismissible: form.isDismissible !== false,
      };
    }
    case 'coupons':
      return {
        code: form.code,
        description: form.description,
        type: form.type,
        value: Number(form.value) || 0,
        minPurchase: Number(form.minPurchase) || 0,
        maxUses: Number(form.maxUses) || 0,
        perUserLimit: Number(form.perUserLimit) || 0,
        appliesTo: form.appliesTo,
        isActive: form.isActive,
      };
    case 'menus':
      return {
        name: form.name,
        location: form.location,
        isActive: form.isActive,
        items: (form.items || []).map((item, index) => ({
          label: item.label,
          url: item.url,
          order: Number(item.order) || index,
        })),
      };
    case 'redirects':
      return {
        from: form.from,
        to: form.to,
        statusCode: Number(form.statusCode) || 301,
        isActive: form.isActive,
      };
    case 'home':
    default:
      return {
        name: form.name,
        type: form.type,
        order: Number(form.order) || 0,
        isActive: form.isActive,
        status: form.status,
        content: form.content || {},
      };
  }
}

function statusBadge(item) {
  if (item.isActive === false) return <Badge tone="neutral">Inactivo</Badge>;
  if (item.status) return <Badge tone={item.status === 'publicado' ? 'success' : 'warning'}>{item.status}</Badge>;
  return <Badge tone="success">Activo</Badge>;
}

export default function AdminContentPage() {
  const [tab, setTab] = useState('home');
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm('home'));
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [picker, setPicker] = useState(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [imageUploadError, setImageUploadError] = useState('');
  const [directUploadTarget, setDirectUploadTarget] = useState(null);
  const directUploadRef = useRef(null);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiNotice, setAiNotice] = useState('');

  const current = TABS.find((item) => item.key === tab) || TABS[0];

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const params = new URLSearchParams({ page: String(page), limit: '50' });
    apiFetch(`${current.endpoint}?${params.toString()}`)
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data)) {
          setItems(data);
          setPagination(null);
        } else {
          setItems(data.items || []);
          setPagination(data.pagination || null);
        }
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
  }, [current.endpoint, page, reloadKey]);

  const changeTab = (key) => {
    setTab(key);
    setPage(1);
    setItems([]);
    setPagination(null);
    setEditing(null);
    setError('');
    setNotice('');
    setAiError('');
    setAiNotice('');
  };

  const openNew = () => {
    setEditing({});
    setForm(emptyForm(tab));
    setError('');
    setNotice('');
    setAiError('');
    setAiNotice('');
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm(toForm(tab, item));
    setError('');
    setNotice('');
    setAiError('');
    setAiNotice('');
  };

  const save = async () => {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const payload = toPayload(tab, form);
      const isNew = !editing?._id;
      await apiFetch(isNew ? current.endpoint : `${current.endpoint}/${editing._id}`, {
        method: isNew ? 'POST' : 'PATCH',
        body: payload,
      });
      setEditing(null);
      setNotice('Contenido guardado.');
      setReloadKey((value) => value + 1);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const generateWithAi = async () => {
    if (!form.title?.trim() && !aiPrompt.trim()) {
      setAiError('Escribí un título o instrucciones para que la IA sepa qué generar.');
      return;
    }

    setAiLoading(true);
    setAiError('');
    setAiNotice('');
    try {
      const kind = tab === 'posts' ? 'post' : 'page';
      const data = await apiFetch('/api/admin/content/generate', {
        method: 'POST',
        body: {
          kind,
          title: form.title || '',
          prompt: aiPrompt,
          imageUrl: form.coverImage?.url || '',
        },
      });

      setForm((currentForm) => {
        const next = {
          ...currentForm,
          title: data.title || currentForm.title,
          excerpt: data.excerpt || currentForm.excerpt,
          content: data.content || currentForm.content,
          seo: {
            ...(currentForm.seo || {}),
            metaTitle: data.seo?.metaTitle || currentForm.seo?.metaTitle || '',
            metaDescription: data.seo?.metaDescription || currentForm.seo?.metaDescription || '',
          },
        };

        if (kind === 'post') {
          next.categoriesText = (data.categories || []).join(', ');
          next.tagsText = (data.tags || []).join(', ');
          next.readingMinutes = data.readingMinutes || currentForm.readingMinutes;
        }

        return next;
      });
      setAiNotice('Contenido generado con IA. Revisalo antes de guardar.');
    } catch (requestError) {
      setAiError(requestError.message);
    } finally {
      setAiLoading(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm('¿Eliminar este contenido?')) return;
    setError('');
    setNotice('');
    try {
      await apiFetch(`${current.endpoint}/${item._id}`, { method: 'DELETE' });
      setNotice('Contenido eliminado.');
      setReloadKey((value) => value + 1);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const setField = (name, value) => setForm((currentForm) => ({ ...currentForm, [name]: value }));

  const setContentField = (name, value) =>
    setForm((currentForm) => ({
      ...currentForm,
      content: { ...(currentForm.content || {}), [name]: value },
    }));

  const changeHomeType = (type) =>
    setForm((currentForm) => ({
      ...currentForm,
      type,
      content: defaultHomeContent(type),
    }));

  const addContentItem = (field, item) =>
    setContentField(field, [...(form.content?.[field] || []), item]);

  const updateContentItem = (field, index, key, value) =>
    setContentField(
      field,
      (form.content?.[field] || []).map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: value } : item
      )
    );

  const removeContentItem = (field, index) =>
    setContentField(
      field,
      (form.content?.[field] || []).filter((_, itemIndex) => itemIndex !== index)
    );

  const openImagePicker = (field) => {
    const currentValue = field.startsWith('content.')
      ? form.content?.[field.replace('content.', '')]
      : form[field];
    setPicker({ field, selected: currentValue ? [currentValue] : [] });
  };

  const startDirectImageUpload = (field, folder) => {
    setDirectUploadTarget({ field, folder });
    directUploadRef.current?.click();
  };

  const handleDirectImageUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !directUploadTarget) return;
    const { field, folder } = directUploadTarget;
    setImageUploading(true);
    setImageUploadError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);
      const data = await apiFetch('/api/admin/media', {
        method: 'POST',
        body: formData,
      });
      const media = data.media || data;
      const value = {
        url: media.url,
        publicId: media.publicId,
        alt: media.alt || file.name.replace(/\.[^/.]+$/, ''),
      };
      if (field.startsWith('content.')) {
        setContentField(field.replace('content.', ''), value);
      } else {
        setField(field, value);
      }
    } catch (requestError) {
      setImageUploadError(requestError.message || 'No se pudo subir la imagen.');
    } finally {
      setImageUploading(false);
      setDirectUploadTarget(null);
    }
  };

  const addMenuItem = () => {
    setForm((current) => ({
      ...current,
      items: [...(current.items || []), { label: '', url: '', order: current.items?.length || 0 }],
    }));
  };

  const removeMenuItem = (index) => {
    setForm((current) => ({
      ...current,
      items: (current.items || []).filter((_, i) => i !== index),
    }));
  };

  const setMenuItemField = (index, field, value) => {
    setForm((current) => {
      const items = [...(current.items || [])];
      items[index] = { ...items[index], [field]: value };
      return { ...current, items };
    });
  };

  const setHeroHighlight = (index, key, value) =>
    setForm((current) => ({
      ...current,
      highlights: normalizeHeroHighlights(current.highlights).map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: value } : item
      ),
    }));

  const toggleBannerActive = async (item) => {
    const nextActive = item.isActive === false;
    setError('');
    setNotice('');
    try {
      const payload = toPayload(
        'banners',
        toForm('banners', { ...item, isActive: nextActive })
      );
      await apiFetch(`/api/admin/content/banners/${item._id}`, {
        method: 'PATCH',
        body: payload,
      });
      setNotice(nextActive ? 'Banner activado.' : 'Banner desactivado.');
      setReloadKey((value) => value + 1);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const renderHeroBannerForm = () => {
    const image = form.imageDesktop;
    const selectedTemplate =
      HERO_TEMPLATES.find((template) => template.value === (form.template || 'onda')) ||
      HERO_TEMPLATES[0];
    const highlights = normalizeHeroHighlights(form.highlights);

    return (
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nombre interno" htmlFor="banner-name" required>
            <input
              id="banner-name"
              value={form.name || ''}
              onChange={(event) => setField('name', event.target.value)}
              className="field-input"
            />
          </Field>
          <Field label="Posición" htmlFor="banner-position">
            <select
              id="banner-position"
              value={form.position}
              onChange={(event) => setField('position', event.target.value)}
              className="field-input"
            >
              {BANNER_POSITIONS.map((position) => (
                <option key={position} value={position}>
                  {BANNER_POSITION_LABELS[position] || position}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Alert tone="info" title="Plantillas de portada">
          El diseño de cada plantilla es fijo: elegís una, subís la foto y cambiás los textos.
          Al activar una portada, las demás se desactivan automáticamente para que se vea solo
          esa. Si dejás un texto vacío, ese elemento no se muestra. Las plantillas{' '}
          <strong>Onda animal</strong>, <strong>Círculo pop</strong> y <strong>Escenario</strong>{' '}
          están pensadas para un <strong>PNG de tu mascota sin fondo</strong> (fondo transparente).
        </Alert>

        <div>
          <p className="field-label">Plantilla de diseño</p>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {HERO_TEMPLATES.map((template) => {
              const selected = (form.template || 'onda') === template.value;
              return (
                <button
                  key={template.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setField('template', template.value)}
                  className={`flex items-start gap-3 rounded-base border p-3 text-left transition ${
                    selected
                      ? 'border-primary bg-primary/10 shadow-sm'
                      : 'border-border bg-background hover:border-primary/50'
                  }`}
                >
                  <TemplateThumb template={template.value} />
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span className="block text-sm font-extrabold text-text">
                        {template.label}
                      </span>
                      {template.cutout ? (
                        <span className="rounded-full bg-brand-teal/10 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-brand-teal">
                          PNG sin fondo
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-muted">
                      {template.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs leading-5 text-muted">
            Plantilla seleccionada: <strong>{selectedTemplate.label}</strong>. Los colores,
            íconos y formas son fijos; vos solo cargás la foto y los textos.
          </p>
        </div>

        <div className="rounded-base border border-border bg-surface p-3">
          <p className="field-label">
            {selectedTemplate.cutout ? 'PNG de tu mascota (sin fondo)' : 'Foto principal'}
          </p>
          <p className="mb-3 text-xs leading-5 text-muted">
            {selectedTemplate.cutout
              ? 'Subí un PNG de tu mascota con fondo transparente (sin fondo, hasta 4 MB). Se muestra recortada, con sombra y sobre el fondo decorativo de la plantilla. No necesita fondo.'
              : 'Es la única foto que tenés que cargar. Se adapta y recorta automáticamente según la plantilla. Recomendado: una foto nítida de tu mascota o del local.'}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {image?.url ? (
              <img
                src={image.url}
                alt=""
                className={`h-24 w-40 rounded-base border border-border ${
                  selectedTemplate.cutout
                    ? 'bg-brand-cream object-contain p-1'
                    : 'object-cover'
                }`}
              />
            ) : (
              <span className="flex h-24 w-40 items-center justify-center rounded-base border border-dashed border-border bg-background text-[10px] font-semibold text-muted">
                Sin foto
              </span>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => openImagePicker('imageDesktop')}
                className="btn-outline px-3 py-2 text-xs"
              >
                Elegir de la biblioteca
              </button>
              <button
                type="button"
                onClick={() => startDirectImageUpload('imageDesktop', 'banners')}
                className="btn-primary px-3 py-2 text-xs"
                disabled={imageUploading}
              >
                {imageUploading && directUploadTarget?.field === 'imageDesktop'
                  ? 'Subiendo...'
                  : 'Subir desde PC'}
              </button>
              {image?.url ? (
                <button
                  type="button"
                  onClick={() => setField('imageDesktop', null)}
                  className="text-xs font-semibold text-error"
                >
                  Quitar
                </button>
              ) : null}
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-base border border-border bg-background p-4">
          <div>
            <p className="text-sm font-extrabold">Textos de la portada</p>
            <p className="mt-1 text-xs leading-5 text-muted">
              Todo lo que se lee en el banner se edita acá.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Antetítulo o etiqueta chica"
              htmlFor="hero-subtitle"
              hint="Ej: TODO PARA TU MASCOTA"
            >
              <input
                id="hero-subtitle"
                maxLength={240}
                value={form.subtitle || ''}
                onChange={(event) => setField('subtitle', event.target.value)}
                className="field-input"
              />
            </Field>
            <Field
              label="Texto del sello (opcional)"
              htmlFor="hero-badge"
              hint="Ej: CALIDAD POROTO. Se muestra como sticker circular en algunas plantillas."
            >
              <input
                id="hero-badge"
                maxLength={80}
                value={form.badgeText || ''}
                onChange={(event) => setField('badgeText', event.target.value)}
                className="field-input"
              />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Título principal"
              htmlFor="hero-title"
              hint="Primera parte del título, en color oscuro."
            >
              <input
                id="hero-title"
                maxLength={180}
                value={form.title || ''}
                onChange={(event) => setField('title', event.target.value)}
                className="field-input"
              />
            </Field>
            <Field
              label="Parte destacada del título"
              htmlFor="hero-highlight"
              hint="Segunda parte del título, resaltada en color."
            >
              <input
                id="hero-highlight"
                maxLength={180}
                value={form.titleHighlight || ''}
                onChange={(event) => setField('titleHighlight', event.target.value)}
                className="field-input"
              />
            </Field>
          </div>
          <Field label="Descripción" htmlFor="hero-text">
            <textarea
              id="hero-text"
              rows="2"
              maxLength={1000}
              value={form.text || ''}
              onChange={(event) => setField('text', event.target.value)}
              className="field-input"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Texto del botón" htmlFor="hero-button">
              <input
                id="hero-button"
                maxLength={80}
                value={form.buttonText || ''}
                onChange={(event) => setField('buttonText', event.target.value)}
                className="field-input"
              />
            </Field>
            <Field
              label="Link del botón"
              htmlFor="hero-link"
              hint="Ej: /productos, /suscripcion, /contacto"
            >
              <input
                id="hero-link"
                maxLength={500}
                value={form.link || ''}
                onChange={(event) => setField('link', event.target.value)}
                className="field-input"
              />
            </Field>
          </div>
        </div>

        <div className="space-y-3 rounded-base border border-border bg-background p-4">
          <div>
            <p className="text-sm font-extrabold">Beneficios destacados</p>
            <p className="mt-1 text-xs leading-5 text-muted">
              Se muestran debajo del botón con íconos fijos. Completá el título para que se vea
              cada uno; podés usar hasta 3.
            </p>
          </div>
          {highlights.map((item, index) => (
            <div
              key={index}
              className="grid gap-3 rounded-base border border-border bg-surface/60 p-3 sm:grid-cols-2"
            >
              <div>
                <label
                  className="text-[11px] font-bold uppercase tracking-wide text-muted"
                  htmlFor={`hero-highlight-title-${index}`}
                >
                  Beneficio {index + 1}: título
                </label>
                <input
                  id={`hero-highlight-title-${index}`}
                  maxLength={80}
                  placeholder={
                    index === 0
                      ? 'Envío gratis'
                      : index === 1
                        ? 'Retiro sin costo'
                        : 'Compra protegida'
                  }
                  value={item.title}
                  onChange={(event) => setHeroHighlight(index, 'title', event.target.value)}
                  className="field-input mt-1.5"
                />
              </div>
              <div>
                <label
                  className="text-[11px] font-bold uppercase tracking-wide text-muted"
                  htmlFor={`hero-highlight-text-${index}`}
                >
                  Beneficio {index + 1}: texto breve
                </label>
                <input
                  id={`hero-highlight-text-${index}`}
                  maxLength={160}
                  placeholder={
                    index === 0
                      ? 'En compras desde $200.000'
                      : index === 1
                        ? 'En el local de Caballito'
                        : 'Coordinamos pago y entrega'
                  }
                  value={item.text}
                  onChange={(event) => setHeroHighlight(index, 'text', event.target.value)}
                  className="field-input mt-1.5"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 rounded-base border border-border bg-surface p-3">
          <label className="flex items-start gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              className="mt-0.5"
              checked={form.isActive !== false}
              onChange={(event) => setField('isActive', event.target.checked)}
            />
            <span>
              Activar esta portada
              <span className="block text-xs font-normal leading-5 text-muted">
                Si la activás, las otras plantillas de portada se desactivan automáticamente.
              </span>
            </span>
          </label>
          <Field label="Orden interno" htmlFor="hero-order">
            <input
              id="hero-order"
              type="number"
              min="0"
              value={form.order || 0}
              onChange={(event) => setField('order', event.target.value)}
              className="field-input w-24"
            />
          </Field>
        </div>
      </div>
    );
  };

  const renderForm = () => {
    if (tab === 'banners' && form.position === 'hero') {
      return renderHeroBannerForm();
    }
    if (tab === 'pages' || tab === 'posts') {
      return (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Título" htmlFor="content-title" required>
              <input id="content-title" value={form.title} onChange={(event) => setField('title', event.target.value)} className="field-input" />
            </Field>
            <Field label="Slug" htmlFor="content-slug" hint="Se genera automáticamente si lo dejás vacío.">
              <input id="content-slug" value={form.slug || ''} onChange={(event) => setField('slug', event.target.value)} className="field-input" />
            </Field>
          </div>
          <Field label="Resumen" htmlFor="content-excerpt">
            <textarea id="content-excerpt" rows="2" value={form.excerpt || ''} onChange={(event) => setField('excerpt', event.target.value)} className="field-input" />
          </Field>
          <Field label="Contenido HTML" htmlFor="content-body">
            <textarea id="content-body" rows="12" value={form.content || ''} onChange={(event) => setField('content', event.target.value)} className="field-input font-mono text-xs" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Estado" htmlFor="content-status">
              <select id="content-status" value={form.status} onChange={(event) => setField('status', event.target.value)} className="field-input">
                {CONTENT_STATUS.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
              </select>
            </Field>
            {tab === 'posts' ? (
              <Field label="Minutos de lectura" htmlFor="content-reading">
                <input id="content-reading" type="number" min="0" value={form.readingMinutes || 0} onChange={(event) => setField('readingMinutes', event.target.value)} className="field-input" />
              </Field>
            ) : (
              <Field label="Orden" htmlFor="content-order">
                <input id="content-order" type="number" min="0" value={form.order || 0} onChange={(event) => setField('order', event.target.value)} className="field-input" />
              </Field>
            )}
          </div>
          {tab === 'posts' ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Categorías (separadas por coma)" htmlFor="content-categories">
                <input id="content-categories" value={form.categoriesText || ''} onChange={(event) => setField('categoriesText', event.target.value)} className="field-input" />
              </Field>
              <Field label="Etiquetas (separadas por coma)" htmlFor="content-tags">
                <input id="content-tags" value={form.tagsText || ''} onChange={(event) => setField('tagsText', event.target.value)} className="field-input" />
              </Field>
            </div>
          ) : (
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" checked={form.showInFooter !== false} onChange={(event) => setField('showInFooter', event.target.checked)} />
              Mostrar en el footer
            </label>
          )}
          <div>
            <p className="field-label">Imagen de portada</p>
            <div className="flex items-center gap-3">
              {form.coverImage?.url ? <img src={form.coverImage.url} alt="" className="h-16 w-16 rounded-base object-cover" /> : null}
              <button type="button" onClick={() => openImagePicker('coverImage')} className="btn-outline">Subir o elegir imagen</button>
              <button
                type="button"
                onClick={() => startDirectImageUpload('coverImage', tab === 'posts' ? 'blog' : 'pages')}
                className="btn-outline"
                disabled={imageUploading}
              >
                {imageUploading && directUploadTarget?.field === 'coverImage' ? 'Subiendo...' : 'Subir desde PC'}
              </button>
              {form.coverImage ? <button type="button" onClick={() => setField('coverImage', null)} className="text-xs text-error">Quitar</button> : null}
            </div>
          </div>

          <div className="space-y-3 rounded-card border border-primary/25 bg-primary/5 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-bold text-text">Generar con IA</p>
                <p className="mt-1 text-xs leading-5 text-muted">
                  Usa el título actual, tus instrucciones y la imagen de portada como referencia.
                  Al generar, se reemplazan el resumen, el contenido y los datos SEO.
                  {tab === 'posts'
                    ? ' En el blog, la IA arma una nota web con secciones modernas, gráficos, estadísticas, tablas, pasos y preguntas frecuentes.'
                    : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={generateWithAi}
                disabled={aiLoading}
                className="btn-primary px-4 py-2 text-xs"
              >
                {aiLoading ? 'Generando...' : 'Generar contenido'}
              </button>
            </div>
            <Field
              label="Instrucciones para la IA"
              hint={
                tab === 'posts'
                  ? 'Ej: nota sobre cómo cuidar a tu perro del calor, con gráficos de riesgo por temperatura, estadísticas, pasos, mitos y preguntas frecuentes. No hace falta que escribas el contenido: la IA lo arma como una nota web moderna.'
                  : 'Ej: página sobre quiénes somos, destacar asesoramiento y variedad de productos.'
              }
            >
              <textarea
                rows="3"
                value={aiPrompt}
                onChange={(event) => setAiPrompt(event.target.value)}
                className="field-input"
                placeholder={
                  tab === 'posts'
                    ? 'Ej: quiero una nota divertida y práctica sobre señales de que tu gato está sano, con gráficos, checklist, mitos y preguntas frecuentes.'
                    : 'Contale a la IA qué querés comunicar, el tono y el público.'
                }
              />
            </Field>
            {aiError ? <Alert tone="error">{aiError}</Alert> : null}
            {aiNotice ? <Alert tone="success">{aiNotice}</Alert> : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="SEO título" htmlFor="content-meta-title">
              <input id="content-meta-title" value={form.seo?.metaTitle || ''} onChange={(event) => setField('seo', { ...form.seo, metaTitle: event.target.value })} className="field-input" />
            </Field>
            <Field label="SEO descripción" htmlFor="content-meta-description">
              <input id="content-meta-description" value={form.seo?.metaDescription || ''} onChange={(event) => setField('seo', { ...form.seo, metaDescription: event.target.value })} className="field-input" />
            </Field>
          </div>
        </div>
      );
    }

    if (tab === 'faqs') {
      return (
        <div className="space-y-4">
          <Field label="Pregunta" htmlFor="faq-question" required>
            <input id="faq-question" value={form.question} onChange={(event) => setField('question', event.target.value)} className="field-input" />
          </Field>
          <Field label="Respuesta" htmlFor="faq-answer" required>
            <textarea id="faq-answer" rows="5" value={form.answer} onChange={(event) => setField('answer', event.target.value)} className="field-input" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Categoría" htmlFor="faq-category">
              <input id="faq-category" value={form.category || ''} onChange={(event) => setField('category', event.target.value)} className="field-input" />
            </Field>
            <Field label="Orden" htmlFor="faq-order">
              <input id="faq-order" type="number" min="0" value={form.order || 0} onChange={(event) => setField('order', event.target.value)} className="field-input" />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={form.isActive !== false} onChange={(event) => setField('isActive', event.target.checked)} />
            Activa
          </label>
        </div>
      );
    }

    if (tab === 'banners') {
      return (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nombre interno" htmlFor="banner-name" required>
              <input id="banner-name" value={form.name} onChange={(event) => setField('name', event.target.value)} className="field-input" />
            </Field>
            <Field label="Posición" htmlFor="banner-position" hint={BANNER_POSITION_HINTS[form.position] || ''}>
              <select id="banner-position" value={form.position} onChange={(event) => setField('position', event.target.value)} className="field-input">
                {BANNER_POSITIONS.map((position) => (
                  <option key={position} value={position}>{BANNER_POSITION_LABELS[position] || position}</option>
                ))}
              </select>
            </Field>
          </div>
          {form.position === 'popup' ? (
            <div className="space-y-4 rounded-base border border-primary/20 bg-primary/5 p-4">
              <div>
                <p className="text-sm font-extrabold">Plantilla del popup</p>
                <p className="mt-1 text-xs leading-5 text-muted">
                  Elegí uno de los 5 modelos. Todos incluyen el formulario de email, el aviso de
                  consentimiento y se adaptan a celular. La imagen que subas más abajo se ubica
                  automáticamente en el lugar de la plantilla elegida.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {POPUP_TEMPLATES.map((template) => {
                  const selected = normalizePopupTemplate(form.popupTemplate) === template.value;
                  return (
                    <button
                      key={template.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setField('popupTemplate', template.value)}
                      className={`flex items-start gap-3 rounded-base border p-3 text-left transition ${
                        selected
                          ? 'border-primary bg-primary/10 shadow-sm'
                          : 'border-border bg-background hover:border-primary/50'
                      }`}
                    >
                      <div className="w-24 shrink-0">
                        <PopupTemplateThumb template={template.value} />
                      </div>
                      <span className="min-w-0">
                        <span className="block text-sm font-extrabold text-text">
                          {template.label}
                        </span>
                        <span className="mt-0.5 block text-xs leading-5 text-muted">
                          {template.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
          {form.position === 'hero' ? (
            <Alert tone="info" title="Banners de portada">
              Cargá una <strong>imagen de fondo</strong> o un <strong>video</strong>. Si hay más de un
              banner activo, se muestran en carrusel y avanzan automáticamente. El <strong>orden</strong>{' '}
              define la secuencia y la <strong>duración</strong> cuánto permanece cada uno en pantalla.
            </Alert>
          ) : null}
          {form.position === 'announcement' ? (
            <Alert tone="info" title="Anuncios de la barra superior">
              El <strong>título</strong> es el mensaje principal. El <strong>texto</strong> se muestra al lado en desktop.
              Si cargás varios anuncios activos, se alternan automáticamente. Cada uno puede tener su propia
              duración en pantalla (por defecto, 2 segundos).
            </Alert>
          ) : null}
          {form.position === 'popup' ? (
            <Alert tone="info" title="Popup de ofertas y descuentos">
              Se muestra como ventana emergente en la tienda (no aparece en carrito, checkout,
              cuenta, pedidos, seguimiento, baja ni suscripción) con un formulario para que dejen
              su email y reciban ofertas. Si activás un popup, los demás se desactivan
              automáticamente. El botón principal de suscripción se agrega solo; el texto de
              botón y el link de más abajo son un enlace extra opcional. En la plantilla Oferta
              Club, el título y su parte destacada van en el panel crema, y la oferta gigante con
              su texto van en el panel verde.
            </Alert>
          ) : null}
          {form.position === 'announcement' || form.position === 'hero' ? (
            <Field
              label="Duración en pantalla (segundos)"
              hint={
                form.position === 'hero'
                  ? 'Tiempo que se muestra este banner antes de pasar al siguiente. Por defecto, 5 segundos.'
                  : 'Cuánto tiempo se muestra este anuncio antes de pasar al siguiente. Por defecto, 2 segundos.'
              }
            >
              <input
                type="number"
                min="1"
                max="60"
                value={form.rotationSeconds ?? (form.position === 'hero' ? 5 : 2)}
                onChange={(event) => setField('rotationSeconds', event.target.value)}
                className="field-input"
              />
            </Field>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={form.position === 'announcement' ? 'Mensaje principal' : 'Título'} htmlFor="banner-title">
              <input id="banner-title" value={form.title || ''} onChange={(event) => setField('title', event.target.value)} className="field-input" />
            </Field>
            {form.position !== 'announcement' ? (
              <Field label="Subtítulo" htmlFor="banner-subtitle">
                <input id="banner-subtitle" value={form.subtitle || ''} onChange={(event) => setField('subtitle', event.target.value)} className="field-input" />
              </Field>
            ) : null}
          </div>
          {form.position === 'popup' ? (() => {
            const popupMeta = getPopupTemplate(form.popupTemplate);
            return (
              <div className="space-y-4 rounded-base border border-border bg-surface p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label={
                      popupMeta.value === 'club'
                        ? 'Parte destacada del título (ej.: a tu email.)'
                        : 'Parte destacada del título (opcional)'
                    }
                    htmlFor="banner-title-highlight"
                    hint={
                      popupMeta.value === 'club'
                        ? 'Se muestra debajo del título, en letra manuscrita color terracota.'
                        : 'Se muestra en color a continuación del título.'
                    }
                  >
                    <input id="banner-title-highlight" value={form.titleHighlight || ''} onChange={(event) => setField('titleHighlight', event.target.value)} className="field-input" maxLength={180} />
                  </Field>
                  <Field label="Etiqueta superior (opcional)" htmlFor="banner-badge">
                    <input id="banner-badge" value={form.badgeText || ''} onChange={(event) => setField('badgeText', event.target.value)} className="field-input" maxLength={80} placeholder="Ej.: Ofertas y descuentos" />
                  </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={popupMeta.offerLabel} htmlFor="banner-popup-offer" hint={popupMeta.offerHint}>
                    <input id="banner-popup-offer" value={form.popupOffer || ''} onChange={(event) => setField('popupOffer', event.target.value)} className="field-input" maxLength={80} placeholder="Ej.: 25% OFF" />
                  </Field>
                  {popupMeta.showOfferNote ? (
                    <Field
                      label="Texto debajo de la oferta"
                      htmlFor="banner-popup-offer-note"
                      hint="La primera línea va en letra manuscrita; las siguientes, como texto de apoyo."
                    >
                      <textarea
                        id="banner-popup-offer-note"
                        rows={3}
                        value={form.popupOfferNote || ''}
                        onChange={(event) => setField('popupOfferNote', event.target.value)}
                        className="field-input"
                        maxLength={240}
                        placeholder={'todos los meses.\nEn la caja a medida.\nSolo suscripción personalizada.'}
                      />
                    </Field>
                  ) : null}
                </div>
              </div>
            );
          })() : null}
          <Field label="Texto" htmlFor="banner-text">
            <textarea id="banner-text" rows="3" value={form.text || ''} onChange={(event) => setField('text', event.target.value)} className="field-input" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={form.position === 'popup' ? 'Texto del enlace extra (opcional)' : 'Texto del botón'} htmlFor="banner-button">
              <input id="banner-button" value={form.buttonText || ''} onChange={(event) => setField('buttonText', event.target.value)} className="field-input" />
            </Field>
            <Field label={form.position === 'popup' ? 'Link del enlace extra (opcional)' : 'Link'} htmlFor="banner-link">
              <input id="banner-link" value={form.link || ''} onChange={(event) => setField('link', event.target.value)} className="field-input" />
            </Field>
          </div>
          {form.position === 'popup' ? (
            <p className="text-xs leading-5 text-muted">
              Opcional: si completás el texto del enlace extra y el link, se muestra como enlace
              debajo del formulario de email. Por ejemplo: “Ver ofertas” → /ofertas.
            </p>
          ) : null}
          {form.position !== 'announcement' ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[
                {
                  field: 'imageDesktop',
                  label: 'Imagen de fondo (desktop)',
                  hint: 'Se muestra en pantallas grandes. Recomendado: 1920 × 720 px.',
                },
                {
                  field: 'imageMobile',
                  label: 'Imagen de fondo (mobile, opcional)',
                  hint: 'Si no la cargás, se usa la imagen de desktop.',
                },
              ].map(({ field, label, hint }) => {
                const image = form[field];
                const isPopup = form.position === 'popup';
                const popupMeta = isPopup ? getPopupTemplate(form.popupTemplate) : null;
                const fieldLabel = isPopup
                  ? field === 'imageDesktop'
                    ? 'Imagen principal (donde va la imagen)'
                    : 'Imagen para celular (opcional)'
                  : label;
                const fieldHint = isPopup
                  ? field === 'imageDesktop'
                    ? popupMeta.imageHint
                    : 'Si no la cargás, en celular se usa la misma imagen principal.'
                  : hint;

                return (
                  <div key={field} className="rounded-base border border-border bg-surface p-3">
                    <p className="field-label">{fieldLabel}</p>
                    <p className="mb-3 text-xs leading-5 text-muted">{fieldHint}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      {image?.url ? (
                        <img
                          src={image.url}
                          alt=""
                          className={`h-16 w-28 rounded-base border border-border ${
                            isPopup ? 'bg-white object-contain' : 'object-cover'
                          }`}
                        />
                      ) : (
                        <span className="flex h-16 w-28 items-center justify-center rounded-base border border-dashed border-border bg-background text-[10px] font-semibold text-muted">
                          Sin imagen
                        </span>
                      )}
                      <button type="button" onClick={() => openImagePicker(field)} className="btn-outline px-3 py-2 text-xs">
                        Elegir
                      </button>
                      <button
                        type="button"
                        onClick={() => startDirectImageUpload(field, 'banners')}
                        className="btn-outline px-3 py-2 text-xs"
                        disabled={imageUploading}
                      >
                        {imageUploading && directUploadTarget?.field === field ? 'Subiendo...' : 'Subir'}
                      </button>
                      {image ? (
                        <button
                          type="button"
                          onClick={() => setField(field, null)}
                          className="text-xs font-semibold text-error"
                        >
                          Quitar
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}
          {form.position === 'hero' ? (
            <div className="space-y-4 rounded-base border border-primary/20 bg-primary/5 p-4">
              <div>
                <p className="text-sm font-extrabold">Video de fondo</p>
                <p className="mt-1 text-xs leading-5 text-muted">
                  Se reproduce en loop, sin sonido y con la imagen de fondo como póster. Se sube
                  directo a Cloudinary, así no pasa por el límite de Vercel.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <VideoUpload
                  value={form.videoDesktop}
                  onChange={(value) => setField('videoDesktop', value)}
                  label="Video desktop (opcional)"
                  hint="MP4 o WebM. Recomendado: 10 a 30 segundos, 1920 × 1080 px."
                />
                <VideoUpload
                  value={form.videoMobile}
                  onChange={(value) => setField('videoMobile', value)}
                  label="Video mobile (opcional)"
                  hint="Si no lo cargás, se usa el video de desktop."
                />
              </div>
              <Field
                label="Efecto del título"
                htmlFor="banner-title-effect"
                hint="Máscara recorta el video dentro de las letras. Scramble anima las letras al entrar."
              >
                <select
                  id="banner-title-effect"
                  value={form.titleEffect || 'none'}
                  onChange={(event) => setField('titleEffect', event.target.value)}
                  className="field-input"
                >
                  <option value="none">Normal</option>
                  <option value="mask">Máscara de texto</option>
                  <option value="scramble">Scramble</option>
                </select>
              </Field>
              {form.titleEffect === 'mask' ? (
                <div className="space-y-4 rounded-base border border-border bg-background p-4">
                  <div>
                    <p className="text-sm font-extrabold">Fondo del efecto máscara</p>
                    <p className="mt-1 text-xs leading-5 text-muted">
                      Elegí qué se ve alrededor de las letras. El video dentro de las letras se
                      mantiene nítido; acá controlás el fondo, el blur y la transparencia.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Tipo de fondo" htmlFor="mask-backdrop">
                      <select
                        id="mask-backdrop"
                        value={form.maskBackdrop || 'video'}
                        onChange={(event) => setField('maskBackdrop', event.target.value)}
                        className="field-input"
                      >
                        <option value="video">Video difuminado</option>
                        <option value="image">Imagen difuminada</option>
                        <option value="color">Color sólido</option>
                        <option value="gradient">Degradado</option>
                        <option value="none">Sin fondo</option>
                      </select>
                    </Field>
                    <Field
                      label={`Oscurecer fondo: ${Number(form.maskOverlayOpacity ?? 25)}%`}
                      htmlFor="mask-overlay"
                      hint="0% deja ver más el fondo; 100% lo deja negro."
                    >
                      <input
                        id="mask-overlay"
                        type="range"
                        min="0"
                        max="100"
                        step="1"
                        value={form.maskOverlayOpacity ?? 25}
                        onChange={(event) => setField('maskOverlayOpacity', event.target.value)}
                        className="w-full accent-primary"
                      />
                    </Field>
                  </div>

                  {['video', 'image'].includes(form.maskBackdrop || 'video') ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field
                        label={`Opacidad del fondo: ${Number(form.maskBackdropOpacity ?? 100)}%`}
                        htmlFor="mask-backdrop-opacity"
                      >
                        <input
                          id="mask-backdrop-opacity"
                          type="range"
                          min="0"
                          max="100"
                          step="1"
                          value={form.maskBackdropOpacity ?? 100}
                          onChange={(event) => setField('maskBackdropOpacity', event.target.value)}
                          className="w-full accent-primary"
                        />
                      </Field>
                      <Field
                        label={`Blur del fondo: ${Number(form.maskBackdropBlur ?? 24)} px`}
                        htmlFor="mask-backdrop-blur"
                      >
                        <input
                          id="mask-backdrop-blur"
                          type="range"
                          min="0"
                          max="100"
                          step="1"
                          value={form.maskBackdropBlur ?? 24}
                          onChange={(event) => setField('maskBackdropBlur', event.target.value)}
                          className="w-full accent-primary"
                        />
                      </Field>
                      <div className="sm:col-span-2">
                        <Field
                          label="Ajuste del fondo"
                          htmlFor="mask-backdrop-fit"
                          hint="Cubrir llena toda la pantalla; Contener muestra el video completo con bordes."
                        >
                          <select
                            id="mask-backdrop-fit"
                            value={form.maskBackdropFit || 'cover'}
                            onChange={(event) => setField('maskBackdropFit', event.target.value)}
                            className="field-input"
                          >
                            <option value="cover">Cubrir pantalla</option>
                            <option value="contain">Ver video completo</option>
                          </select>
                        </Field>
                      </div>
                    </div>
                  ) : null}

                  {form.maskBackdrop === 'color' ? (
                    <Field label="Color de fondo" htmlFor="mask-backdrop-color">
                      <div className="flex items-center gap-3">
                        <input
                          id="mask-backdrop-color"
                          type="color"
                          value={form.maskBackdropColor || '#111111'}
                          onChange={(event) => setField('maskBackdropColor', event.target.value)}
                          className="h-11 w-16 cursor-pointer rounded-base border border-border bg-background p-1"
                        />
                        <input
                          value={form.maskBackdropColor || '#111111'}
                          onChange={(event) => setField('maskBackdropColor', event.target.value)}
                          className="field-input"
                        />
                      </div>
                    </Field>
                  ) : null}

                  {form.maskBackdrop === 'gradient' ? (
                    <div className="grid gap-4 sm:grid-cols-3">
                      <Field label="Color desde" htmlFor="mask-gradient-from">
                        <input
                          id="mask-gradient-from"
                          type="color"
                          value={form.maskGradientFrom || '#1f2937'}
                          onChange={(event) => setField('maskGradientFrom', event.target.value)}
                          className="h-11 w-full cursor-pointer rounded-base border border-border bg-background p-1"
                        />
                      </Field>
                      <Field label="Color hasta" htmlFor="mask-gradient-to">
                        <input
                          id="mask-gradient-to"
                          type="color"
                          value={form.maskGradientTo || '#000000'}
                          onChange={(event) => setField('maskGradientTo', event.target.value)}
                          className="h-11 w-full cursor-pointer rounded-base border border-border bg-background p-1"
                        />
                      </Field>
                      <Field label="Ángulo" htmlFor="mask-gradient-angle">
                        <input
                          id="mask-gradient-angle"
                          type="number"
                          min="0"
                          max="360"
                          value={form.maskGradientAngle ?? 180}
                          onChange={(event) => setField('maskGradientAngle', event.target.value)}
                          className="field-input"
                        />
                      </Field>
                    </div>
                  ) : null}

                  <Field
                    label={`Opacidad del video en las letras: ${Number(form.maskMediaOpacity ?? 100)}%`}
                    htmlFor="mask-media-opacity"
                    hint="100% mantiene el video nítido y brillante. Bajalo si querés que se mezcle con el fondo."
                  >
                    <input
                      id="mask-media-opacity"
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      value={form.maskMediaOpacity ?? 100}
                      onChange={(event) => setField('maskMediaOpacity', event.target.value)}
                      className="w-full accent-primary"
                    />
                  </Field>

                  <div className="rounded-base border border-border bg-surface/60 p-3">
                    <label className="flex items-center gap-2 text-sm font-semibold">
                      <input
                        type="checkbox"
                        checked={form.maskOutlineEnabled !== false}
                        onChange={(event) =>
                          setField('maskOutlineEnabled', event.target.checked)
                        }
                      />
                      Borde de las letras
                    </label>
                    <p className="mt-1 text-xs leading-5 text-muted">
                      Agrega un contorno para separar las letras del fondo.
                    </p>
                    {form.maskOutlineEnabled !== false ? (
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <Field label="Color del borde" htmlFor="mask-outline-color">
                          <div className="flex items-center gap-3">
                            <input
                              id="mask-outline-color"
                              type="color"
                              value={form.maskOutlineColor || '#ffffff'}
                              onChange={(event) =>
                                setField('maskOutlineColor', event.target.value)
                              }
                              className="h-11 w-16 cursor-pointer rounded-base border border-border bg-background p-1"
                            />
                            <input
                              value={form.maskOutlineColor || '#ffffff'}
                              onChange={(event) =>
                                setField('maskOutlineColor', event.target.value)
                              }
                              className="field-input"
                            />
                          </div>
                        </Field>
                        <Field
                          label={`Grosor del borde: ${Number(form.maskOutlineWidth ?? 8)} px`}
                          htmlFor="mask-outline-width"
                        >
                          <input
                            id="mask-outline-width"
                            type="range"
                            min="0"
                            max="40"
                            step="1"
                            value={form.maskOutlineWidth ?? 8}
                            onChange={(event) =>
                              setField('maskOutlineWidth', event.target.value)
                            }
                            className="w-full accent-primary"
                          />
                        </Field>
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
          {form.position !== 'announcement' && form.position !== 'popup' ? (
            <label className="flex items-start gap-3 rounded-base border border-border bg-surface p-3">
              <input
                type="checkbox"
                className="mt-0.5"
                checked={form.darkOverlay !== false}
                onChange={(event) => setField('darkOverlay', event.target.checked)}
              />
              <span>
                <span className="block text-sm font-semibold">Oscurecer imagen de fondo</span>
                <span className="mt-0.5 block text-xs leading-5 text-muted">
                  Aplica un degradé oscuro para que el texto se lea mejor. Desactivalo si tu imagen ya tiene contraste propio.
                </span>
              </span>
            </label>
          ) : null}
          {form.position === 'popup' ? (
            <div className="grid gap-4 rounded-base border border-border bg-surface p-4 sm:grid-cols-2">
              <Field
                label="Volver a mostrarlo cada (días)"
                htmlFor="banner-popup-frequency"
                hint="Si la persona cierra el popup, no se le vuelve a mostrar hasta pasar estos días. Usá 0 para mostrarlo siempre."
              >
                <input
                  id="banner-popup-frequency"
                  type="number"
                  min="0"
                  max="365"
                  step="1"
                  value={form.popupFrequencyDays ?? 7}
                  onChange={(event) => setField('popupFrequencyDays', event.target.value)}
                  className="field-input"
                />
              </Field>
              <label className="flex items-start gap-3 self-start rounded-base border border-border bg-background p-3 sm:mt-6">
                <input
                  type="checkbox"
                  className="mt-0.5"
                  checked={form.isDismissible !== false}
                  onChange={(event) => setField('isDismissible', event.target.checked)}
                />
                <span>
                  <span className="block text-sm font-semibold">Se puede cerrar</span>
                  <span className="mt-0.5 block text-xs leading-5 text-muted">
                    Muestra la cruz, permite cerrar tocando afuera y con la tecla Escape.
                  </span>
                </span>
              </label>
            </div>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Orden" htmlFor="banner-order">
              <input id="banner-order" type="number" min="0" value={form.order || 0} onChange={(event) => setField('order', event.target.value)} className="field-input" />
            </Field>
            <label className="flex items-center gap-2 self-end text-sm font-semibold">
              <input type="checkbox" checked={form.isActive !== false} onChange={(event) => setField('isActive', event.target.checked)} />
              Activo
            </label>
          </div>
        </div>
      );
    }

    if (tab === 'coupons') {
      return (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Código" htmlFor="coupon-code" required>
              <input id="coupon-code" value={form.code} onChange={(event) => setField('code', event.target.value.toUpperCase())} className="field-input" />
            </Field>
            <Field label="Tipo" htmlFor="coupon-type">
              <select id="coupon-type" value={form.type} onChange={(event) => setField('type', event.target.value)} className="field-input">
                <option value="percent">Porcentaje</option>
                <option value="fixed">Monto fijo</option>
              </select>
            </Field>
          </div>
          <Field label="Descripción" htmlFor="coupon-description">
            <input id="coupon-description" value={form.description || ''} onChange={(event) => setField('description', event.target.value)} className="field-input" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Valor" htmlFor="coupon-value">
              <input id="coupon-value" type="number" min="0" value={form.value || 0} onChange={(event) => setField('value', event.target.value)} className="field-input" />
            </Field>
            <Field label="Compra mínima" htmlFor="coupon-min">
              <input id="coupon-min" type="number" min="0" value={form.minPurchase || 0} onChange={(event) => setField('minPurchase', event.target.value)} className="field-input" />
            </Field>
            <Field label="Usos máximos (0 = ilimitado)" htmlFor="coupon-max">
              <input id="coupon-max" type="number" min="0" value={form.maxUses || 0} onChange={(event) => setField('maxUses', event.target.value)} className="field-input" />
            </Field>
            <Field label="Límite por usuario (0 = sin límite)" htmlFor="coupon-user">
              <input id="coupon-user" type="number" min="0" value={form.perUserLimit || 0} onChange={(event) => setField('perUserLimit', event.target.value)} className="field-input" />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={form.isActive !== false} onChange={(event) => setField('isActive', event.target.checked)} />
            Activo
          </label>
        </div>
      );
    }

    if (tab === 'menus') {
      return (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nombre" htmlFor="menu-name" required>
              <input id="menu-name" value={form.name} onChange={(event) => setField('name', event.target.value)} className="field-input" />
            </Field>
            <Field label="Ubicación" htmlFor="menu-location">
              <select id="menu-location" value={form.location} onChange={(event) => setField('location', event.target.value)} className="field-input">
                <option value="header">Header</option>
                <option value="footer">Footer</option>
                <option value="quickLinks">Links rápidos</option>
                <option value="mobile">Mobile</option>
              </select>
            </Field>
          </div>
          <div>
            <p className="field-label">Items del menú</p>
            <div className="border border-border rounded-base p-3">
              {(form.items || []).map((item, index) => (
                <div key={index} className="grid gap-2 sm:grid-cols-[1fr_2fr_1fr_auto] items-end mb-2 border-b border-border pb-2 last:border-0 last:mb-0 last:pb-0">
                  <Field label={`Ítem ${index + 1} - Label`}>
                    <input
                      className="field-input"
                      value={item.label || ''}
                      onChange={(event) => setMenuItemField(index, 'label', event.target.value)}
                    />
                  </Field>
                  <Field label="URL">
                    <input
                      className="field-input"
                      value={item.url || ''}
                      onChange={(event) => setMenuItemField(index, 'url', event.target.value)}
                    />
                  </Field>
                  <Field label="Orden">
                    <input
                      className="field-input w-20"
                      type="number"
                      min="0"
                      value={item.order || index}
                      onChange={(event) => setMenuItemField(index, 'order', Number(event.target.value) || index)}
                    />
                  </Field>
                  <button
                    type="button"
                    onClick={() => removeMenuItem(index)}
                    className="text-error text-xs hover:bg-error/5 rounded px-2 py-1"
                  >
                    Eliminar
                  </button>
                </div>
              ))}
              {form.items?.length === 0 && (
                <p className="text-xs text-muted text-center py-3">No hay items todavía. Agregá uno abajo.</p>
              )}
            </div>
            <button
              type="button"
              onClick={addMenuItem}
              className="btn-outline text-xs px-3 py-1.5 mt-2"
            >
              + Agregar ítem
            </button>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={form.isActive !== false} onChange={(event) => setField('isActive', event.target.checked)} />
            Activo
          </label>
        </div>
      );
    }

    if (tab === 'redirects') {
      return (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Desde" htmlFor="redirect-from" required>
              <input id="redirect-from" value={form.from} onChange={(event) => setField('from', event.target.value)} className="field-input" placeholder="/viejo" />
            </Field>
            <Field label="Hacia" htmlFor="redirect-to" required>
              <input id="redirect-to" value={form.to} onChange={(event) => setField('to', event.target.value)} className="field-input" placeholder="/nuevo" />
            </Field>
            <Field label="Código" htmlFor="redirect-code">
              <select id="redirect-code" value={form.statusCode} onChange={(event) => setField('statusCode', event.target.value)} className="field-input">
                <option value="301">301 permanente</option>
                <option value="302">302 temporal</option>
              </select>
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={form.isActive !== false} onChange={(event) => setField('isActive', event.target.checked)} />
            Activa
          </label>
        </div>
      );
    }

    const content = form.content || {};
    const typeOption = HOME_TYPE_OPTIONS.find((option) => option.value === form.type) || HOME_TYPE_OPTIONS[0];

    return (
      <div className="space-y-5">
        <div className="rounded-base border border-primary/20 bg-primary/5 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-primary">Estás configurando</p>
          <p className="mt-1 text-sm font-bold text-text">{typeOption.label}</p>
          <p className="mt-1 text-sm leading-6 text-muted">{typeOption.description}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nombre interno" htmlFor="home-name" hint="Solo se usa para identificarla en este panel." required>
            <input id="home-name" value={form.name} onChange={(event) => setField('name', event.target.value)} className="field-input" />
          </Field>
          <Field label="Tipo de sección" htmlFor="home-type" hint="Define qué bloque se muestra en la home.">
            <select id="home-type" value={form.type} onChange={(event) => changeHomeType(event.target.value)} className="field-input">
              {HOME_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Orden" htmlFor="home-order" hint="Menor número aparece primero.">
            <input id="home-order" type="number" min="0" value={form.order || 0} onChange={(event) => setField('order', event.target.value)} className="field-input" />
          </Field>
          <Field label="Estado" htmlFor="home-status">
            <select id="home-status" value={form.status} onChange={(event) => setField('status', event.target.value)} className="field-input">
              {CONTENT_STATUS.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          </Field>
        </div>

        {form.type === 'hero' || form.type === 'midBanner' ? (
          <Alert tone="info" title="Este bloque usa banners">
            {form.type === 'hero'
              ? 'La portada toma todos los banners activos con posición "hero". Si cargás varios, se muestran en carrusel automático con sus imágenes de fondo.'
              : 'La imagen, el título y el botón se editan en la pestaña Banners. Usá la posición "listing".'}
          </Alert>
        ) : null}

        {form.type === 'subscriptionSpotlight' ? (
          <div className="space-y-4">
            <Field label="Etiqueta superior">
              <input
                value={content.eyebrow || ''}
                onChange={(event) => setContentField('eyebrow', event.target.value)}
                className="field-input"
              />
            </Field>
            <Field label="Título">
              <input
                value={content.title || ''}
                onChange={(event) => setContentField('title', event.target.value)}
                className="field-input"
              />
            </Field>
            <Field label="Texto">
              <textarea
                rows="3"
                value={content.text || ''}
                onChange={(event) => setContentField('text', event.target.value)}
                className="field-input"
              />
            </Field>
            <p className="text-xs leading-5 text-muted">
              Los beneficios, el descuento del BOX a medida y el envío gratis se toman
              automáticamente de la configuración de suscripciones.
            </p>
          </div>
        ) : null}

        {form.type === 'benefits' ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold">Beneficios</p>
                <p className="text-xs text-muted">Se muestran como tarjetas debajo de la portada.</p>
              </div>
              <button
                type="button"
                onClick={() => addContentItem('items', { icon: 'paw', title: '', text: '' })}
                className="btn-outline px-3 py-1.5 text-xs"
              >
                Agregar
              </button>
            </div>
            {(content.items || []).map((item, index) => (
              <div key={index} className="space-y-3 rounded-base border border-border bg-surface p-3">
                <div className="grid gap-3 sm:grid-cols-[150px_1fr]">
                  <Field label="Ícono">
                    <select
                      value={item.icon || 'paw'}
                      onChange={(event) => updateContentItem('items', index, 'icon', event.target.value)}
                      className="field-input"
                    >
                      {BENEFIT_ICONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </Field>
                  <Field label="Título">
                    <input
                      value={item.title || ''}
                      onChange={(event) => updateContentItem('items', index, 'title', event.target.value)}
                      className="field-input"
                    />
                  </Field>
                </div>
                <Field label="Texto">
                  <textarea
                    rows="2"
                    value={item.text || ''}
                    onChange={(event) => updateContentItem('items', index, 'text', event.target.value)}
                    className="field-input"
                  />
                </Field>
                <button
                  type="button"
                  onClick={() => removeContentItem('items', index)}
                  className="text-xs font-bold text-error"
                >
                  Quitar beneficio
                </button>
              </div>
            ))}
          </div>
        ) : null}

        {form.type === 'howToBuy' ? (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Etiqueta superior">
                <input
                  value={content.eyebrow || ''}
                  onChange={(event) => setContentField('eyebrow', event.target.value)}
                  className="field-input"
                />
              </Field>
              <Field label="Título">
                <input
                  value={content.title || ''}
                  onChange={(event) => setContentField('title', event.target.value)}
                  className="field-input"
                />
              </Field>
            </div>
            <Field label="Texto">
              <textarea
                rows="2"
                value={content.text || ''}
                onChange={(event) => setContentField('text', event.target.value)}
                className="field-input"
              />
            </Field>
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold">Pasos para comprar</p>
                  <p className="text-xs text-muted">
                    Se muestran como tarjetas numeradas. Los íconos son fijos según la posición.
                  </p>
                </div>
                {(content.items || []).length < 3 ? (
                  <button
                    type="button"
                    onClick={() => addContentItem('items', { icon: 'chat', title: '', text: '' })}
                    className="btn-outline px-3 py-1.5 text-xs"
                  >
                    Agregar paso
                  </button>
                ) : null}
              </div>
              {(content.items || []).map((item, index) => (
                <div key={index} className="space-y-3 rounded-base border border-border bg-surface p-3">
                  <Field label={`Paso ${index + 1}: título`}>
                    <input
                      value={item.title || ''}
                      onChange={(event) => updateContentItem('items', index, 'title', event.target.value)}
                      className="field-input"
                    />
                  </Field>
                  <Field label={`Paso ${index + 1}: descripción`}>
                    <textarea
                      rows="2"
                      value={item.text || ''}
                      onChange={(event) => updateContentItem('items', index, 'text', event.target.value)}
                      className="field-input"
                    />
                  </Field>
                  <button
                    type="button"
                    onClick={() => removeContentItem('items', index)}
                    className="text-xs font-bold text-error"
                  >
                    Quitar paso
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {form.type === 'testimonials' ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold">Opiniones</p>
                <p className="text-xs text-muted">Agregá nombres y comentarios reales de clientes.</p>
              </div>
              <button
                type="button"
                onClick={() => addContentItem('items', { name: '', text: '', rating: 5 })}
                className="btn-outline px-3 py-1.5 text-xs"
              >
                Agregar
              </button>
            </div>
            {(content.items || []).map((item, index) => (
              <div key={index} className="space-y-3 rounded-base border border-border bg-surface p-3">
                <Field label="Nombre">
                  <input
                    value={item.name || ''}
                    onChange={(event) => updateContentItem('items', index, 'name', event.target.value)}
                    className="field-input"
                  />
                </Field>
                <Field label="Comentario">
                  <textarea
                    rows="2"
                    value={item.text || ''}
                    onChange={(event) => updateContentItem('items', index, 'text', event.target.value)}
                    className="field-input"
                  />
                </Field>
                <button
                  type="button"
                  onClick={() => removeContentItem('items', index)}
                  className="text-xs font-bold text-error"
                >
                  Quitar testimonio
                </button>
              </div>
            ))}
          </div>
        ) : null}

        {form.type === 'kineticText' ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Etiqueta superior" hint="Texto corto arriba del título.">
              <input
                value={content.eyebrow || ''}
                onChange={(event) => setContentField('eyebrow', event.target.value)}
                className="field-input"
              />
            </Field>
            <Field label="Título">
              <input
                value={content.title || ''}
                onChange={(event) => setContentField('title', event.target.value)}
                className="field-input"
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Texto de apoyo">
                <textarea
                  rows="3"
                  value={content.text || ''}
                  onChange={(event) => setContentField('text', event.target.value)}
                  className="field-input"
                />
              </Field>
            </div>
          </div>
        ) : null}

        {form.type === 'marquee' ? (
          <div className="space-y-4">
            <Field
              label="Textos del marquee"
              hint="Uno por línea. Se repiten automáticamente en la franja."
            >
              <textarea
                rows="6"
                value={(content.items || []).join('\n')}
                onChange={(event) =>
                  setContentField(
                    'items',
                    event.target.value
                      .split('\n')
                      .map((item) => item.trim())
                      .filter(Boolean)
                  )
                }
                className="field-input"
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Velocidad (segundos)" hint="Menos segundos = más rápido.">
                <input
                  type="number"
                  min="8"
                  max="120"
                  value={content.speed || 28}
                  onChange={(event) => setContentField('speed', Number(event.target.value) || 28)}
                  className="field-input"
                />
              </Field>
              <Field label="Dirección">
                <select
                  value={content.direction || 'left'}
                  onChange={(event) => setContentField('direction', event.target.value)}
                  className="field-input"
                >
                  <option value="left">Izquierda</option>
                  <option value="right">Derecha</option>
                </select>
              </Field>
              <Field label="Tema">
                <select
                  value={content.theme || 'dark'}
                  onChange={(event) => setContentField('theme', event.target.value)}
                  className="field-input"
                >
                  <option value="dark">Oscuro</option>
                  <option value="primary">Naranja / marca</option>
                  <option value="light">Claro</option>
                </select>
              </Field>
            </div>
          </div>
        ) : null}

        {['featuredCategories', 'featuredProducts', 'offers', 'newProducts', 'subscriptionPlans', 'brands', 'faqs', 'newsletter'].includes(form.type) ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Título visible">
              <input value={content.title || ''} onChange={(event) => setContentField('title', event.target.value)} className="field-input" />
            </Field>
            <Field label="Texto introductorio">
              <textarea rows="2" value={content.text || ''} onChange={(event) => setContentField('text', event.target.value)} className="field-input" />
            </Field>
          </div>
        ) : null}

        {['featuredCategories', 'featuredProducts', 'offers', 'newProducts', 'subscriptionPlans', 'faqs'].includes(form.type) ? (
          <Field label="Cantidad máxima" hint="Dejá 8 para mostrar hasta 8 elementos.">
            <input
              type="number"
              min="1"
              max="24"
              value={content.limit || 8}
              onChange={(event) => setContentField('limit', Number(event.target.value) || 8)}
              className="field-input"
            />
          </Field>
        ) : null}

        {form.type === 'featuredCategories' ? (
          <Field
            label="Categorías específicas (opcional)"
            hint="Dejalo vacío para mostrar automáticamente las categorías principales. Si querés elegirlas, separá los slugs por coma."
          >
            <input
              value={(content.categorySlugs || []).join(', ')}
              onChange={(event) =>
                setContentField(
                  'categorySlugs',
                  event.target.value.split(',').map((value) => value.trim()).filter(Boolean)
                )
              }
              className="field-input"
              placeholder="alimentos, snacks, juguetes"
            />
          </Field>
        ) : null}

        {form.type === 'featuredProducts' ? (
          <Alert tone="info" title="¿Cómo elijo los productos?">
            Se muestran los productos marcados como <strong>destacados</strong> en Catálogo &gt; Productos.
          </Alert>
        ) : null}

        {form.type === 'offers' ? (
          <Alert tone="info" title="Las ofertas se cargan desde el producto">
            Este bloque muestra automáticamente los productos que tengan un precio de oferta vigente.
          </Alert>
        ) : null}

        {form.type === 'newProducts' ? (
          <Alert tone="info" title="Se actualiza solo">
            Muestra los últimos productos activos del catálogo, sin necesidad de elegirlos a mano.
          </Alert>
        ) : null}

        {form.type === 'faqs' ? (
          <Alert tone="info" title="Las preguntas se cargan aparte">
            Este bloque solo elige el título y cuántas preguntas mostrar. Las preguntas se administran en la pestaña{' '}
            <strong>Preguntas frecuentes</strong>.
          </Alert>
        ) : null}

        {form.type === 'map' ? (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Título visible">
                <input value={content.title || ''} onChange={(event) => setContentField('title', event.target.value)} className="field-input" />
              </Field>
              <Field label="Texto introductorio">
                <textarea rows="2" value={content.text || ''} onChange={(event) => setContentField('text', event.target.value)} className="field-input" />
              </Field>
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={content.showHours !== false}
                onChange={(event) => setContentField('showHours', event.target.checked)}
              />
              Mostrar horarios de atención
            </label>
            <Alert tone="info" title="Dirección, teléfono y mapa">
              Se editan en <strong>Configuración &gt; Negocio</strong>. Este bloque los toma automáticamente.
            </Alert>
          </div>
        ) : null}

        {form.type === 'newsletter' ? (
          <Field label="Texto del botón">
            <input value={content.buttonText || ''} onChange={(event) => setContentField('buttonText', event.target.value)} className="field-input" />
          </Field>
        ) : null}

        {form.type === 'textImage' ? (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Título visible">
                <input value={content.title || ''} onChange={(event) => setContentField('title', event.target.value)} className="field-input" />
              </Field>
              <Field label="Texto del botón">
                <input value={content.buttonText || ''} onChange={(event) => setContentField('buttonText', event.target.value)} className="field-input" />
              </Field>
              <Field label="Link del botón">
                <input value={content.link || ''} onChange={(event) => setContentField('link', event.target.value)} className="field-input" placeholder="/productos" />
              </Field>
            </div>
            <Field label="Texto">
              <textarea rows="4" value={content.text || ''} onChange={(event) => setContentField('text', event.target.value)} className="field-input" />
            </Field>
            <Field label="Imagen">
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => openImagePicker('content.image')} className="btn-outline">
                  Subir o elegir imagen
                </button>
                <button
                  type="button"
                  onClick={() => startDirectImageUpload('content.image', 'pages')}
                  className="btn-outline"
                  disabled={imageUploading}
                >
                  {imageUploading && directUploadTarget?.field === 'content.image' ? 'Subiendo...' : 'Subir desde PC'}
                </button>
                {content.image ? (
                  <button type="button" onClick={() => setContentField('image', null)} className="text-xs font-bold text-error">
                    Quitar imagen
                  </button>
                ) : null}
              </div>
            </Field>
          </div>
        ) : null}

        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={form.isActive !== false} onChange={(event) => setField('isActive', event.target.checked)} />
          Mostrar esta sección en la home
        </label>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="CMS"
        title="Contenido"
        description="Elegí qué parte del sitio querés editar. Cada pestaña agrupa un tipo de contenido distinto."
        actions={<button type="button" onClick={openNew} className="btn-primary">Nuevo contenido</button>}
      />

      <div className="flex gap-1 overflow-x-auto border-b border-border pb-px">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => changeTab(item.key)}
            className={`shrink-0 whitespace-nowrap rounded-t-base px-4 py-2 text-sm font-semibold ${
              tab === item.key ? 'border border-border border-b-background bg-background text-primary' : 'text-muted hover:text-text'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="text-sm leading-6 text-muted">{current.description}</p>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {notice ? <Alert tone="success">{notice}</Alert> : null}
      {imageUploadError ? <Alert tone="error">{imageUploadError}</Alert> : null}

      {loading ? <Spinner label="Cargando contenido..." /> : null}

      {!loading && items.length === 0 ? (
        <EmptyState title="Sin contenido" description="Creá el primer registro con el botón Nuevo contenido." />
      ) : null}

      {!loading && items.length ? (
        <div className="surface-card overflow-hidden">
          <div className="divide-y divide-border">
            {items.map((item) => (
              <div key={item._id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold">
                    {item[current.titleField] || (tab === 'home' ? HOME_TYPE_LABELS[item.type] : item.name) || '—'}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {tab === 'home'
                      ? HOME_TYPE_LABELS[item.type]
                      : tab === 'banners'
                        ? `${BANNER_POSITION_LABELS[item.position] || item.position}${
                            item.position === 'hero'
                              ? ` · ${HERO_TEMPLATE_LABELS[item.template] || HERO_TEMPLATE_LABELS.onda}`
                              : ''
                          }${
                            item.position === 'announcement' ? ` · ${item.rotationSeconds || 2}s` : ''
                          }`
                        : item[current.subtitleField] || ''}
                    {tab === 'home' ? ` · Orden ${item.order || 0}` : ''}
                    {item.createdAt ? ` · ${formatDate(item.createdAt)}` : ''}
                    {tab === 'coupons' && item.value ? ` · ${item.type === 'percent' ? `${item.value}%` : formatCurrency(item.value)}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {statusBadge(item)}
                  {tab === 'banners' ? (
                    <button
                      type="button"
                      onClick={() => toggleBannerActive(item)}
                      className="btn-outline px-3 py-2 text-xs"
                    >
                      {item.isActive === false ? 'Activar' : 'Desactivar'}
                    </button>
                  ) : null}
                  <button type="button" onClick={() => openEdit(item)} className="btn-outline px-3 py-2 text-xs">Editar</button>
                  <button type="button" onClick={() => remove(item)} className="px-2 text-xs font-semibold text-error">Eliminar</button>
                </div>
              </div>
            ))}
          </div>
          {pagination ? <div className="px-4 pb-4"><Pagination pagination={pagination} onPageChange={setPage} /></div> : null}
        </div>
      ) : null}

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?._id ? `Editar ${current.label}` : `Nuevo ${current.label}`}
        footer={(
          <>
            <button type="button" onClick={() => setEditing(null)} className="btn-outline">Cancelar</button>
            <button type="button" onClick={save} disabled={saving} className="btn-primary">{saving ? 'Guardando...' : 'Guardar'}</button>
          </>
        )}
      >
        {renderForm()}
      </Modal>

      <input
        ref={directUploadRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleDirectImageUpload}
      />

      <MediaPicker
        key={picker?.field || 'closed'}
        open={Boolean(picker)}
        onClose={() => setPicker(null)}
        uploadFolder={
          picker?.field === 'imageDesktop' || picker?.field === 'imageMobile'
            ? 'banners'
            : tab === 'posts'
              ? 'blog'
              : 'pages'
        }
        selected={picker?.selected || []}
        onSelect={(assets) => {
          if (!picker?.field) return;
          const value = assets[0] || null;
          if (picker.field.startsWith('content.')) {
            setContentField(picker.field.replace('content.', ''), value);
          } else {
            setField(picker.field, value);
          }
        }}
      />
    </div>
  );
}
