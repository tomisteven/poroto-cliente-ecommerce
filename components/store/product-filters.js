'use client';

import { useRouter, useSearchParams } from 'next/navigation';

const SPECIES = [['', 'Todas las especies'], ['perro', 'Perros'], ['gato', 'Gatos'], ['otros', 'Otros']];
const STAGES = [['', 'Todas las edades'], ['cachorro', 'Cachorros'], ['adulto', 'Adultos'], ['senior', 'Senior']];
const SIZES = [['', 'Todos los tamaños'], ['pequeno', 'Pequeño'], ['mediano', 'Mediano'], ['grande', 'Grande']];
const TYPES = [['', 'Todos los formatos'], ['unit', 'Bolsa / unidad'], ['bulk', 'Fraccionado por kilo']];
const SORTS = [['order', 'Recomendados'], ['price-asc', 'Menor precio'], ['price-desc', 'Mayor precio'], ['name', 'Nombre'], ['recent', 'Novedades']];
const FILTER_KEYS = ['search', 'category', 'brand', 'species', 'stage', 'breedSize', 'type', 'inStock', 'offers'];

function Select({ name, label, options, value, onChange }) {
  return (
    <div>
      <label className="field-label" htmlFor={name}>{label}</label>
      <select id={name} value={value} onChange={onChange} className="field-input">
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>{optionLabel}</option>
        ))}
      </select>
    </div>
  );
}

function ChevronIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export default function ProductFilters({ categories = [], brands = [], basePath = '/productos', lockedCategory = '', lockedOffers = false }) {
  const router = useRouter();
  const params = useSearchParams();

  const update = (key, value) => {
    const next = new URLSearchParams(params.toString());
    next.delete('offers');
    const effectiveKey = key === 'offers' && lockedOffers ? '' : key;
    if (effectiveKey) {
      const isDefaultSort = effectiveKey === 'sort' && value === 'order';
      if (value && !isDefaultSort) next.set(effectiveKey, value);
      else next.delete(effectiveKey);
    }
    next.delete('page');
    if (next.get('sort') === 'order') next.delete('sort');
    if (lockedCategory && key !== 'category') next.delete('category');

    const target = key === 'category' && lockedCategory ? '/productos' : basePath;
    const search = next.toString();
    router.push(search ? `${target}?${search}` : target);
  };

  const clearFilters = () => {
    router.push(lockedOffers ? basePath : '/productos');
  };

  const activeFilterCount = FILTER_KEYS.filter((key) => Boolean(params.get(key))).length;

  const renderFields = (prefix) => (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
      <div>
        <label className="field-label" htmlFor={`${prefix}-filter-search`}>Buscar</label>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            update('search', event.currentTarget.search.value);
          }}
        >
          <input id={`${prefix}-filter-search`} name="search" defaultValue={params.get('search') || ''} className="field-input" placeholder="Nombre o SKU" />
        </form>
      </div>
      <Select
        name={`${prefix}-filter-category`}
        label="Categoría"
        value={lockedCategory || params.get('category') || ''}
        onChange={(event) => update('category', event.target.value)}
        options={[['', 'Todas'], ...categories.map((category) => [category.slug, `${'— '.repeat(category.depth || 0)}${category.name}`])]}
      />
      <Select
        name={`${prefix}-filter-brand`}
        label="Marca"
        value={params.get('brand') || ''}
        onChange={(event) => update('brand', event.target.value)}
        options={[['', 'Todas'], ...brands.map((brand) => [brand.slug, brand.name])]}
      />
      <Select name={`${prefix}-filter-species`} label="Especie" value={params.get('species') || ''} onChange={(event) => update('species', event.target.value)} options={SPECIES} />
      <Select name={`${prefix}-filter-stage`} label="Edad" value={params.get('stage') || ''} onChange={(event) => update('stage', event.target.value)} options={STAGES} />
      <Select name={`${prefix}-filter-size`} label="Tamaño" value={params.get('breedSize') || ''} onChange={(event) => update('breedSize', event.target.value)} options={SIZES} />
      <Select name={`${prefix}-filter-type`} label="Formato" value={params.get('type') || ''} onChange={(event) => update('type', event.target.value)} options={TYPES} />
      <Select name={`${prefix}-filter-sort`} label="Ordenar" value={params.get('sort') || 'order'} onChange={(event) => update('sort', event.target.value)} options={SORTS} />
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" checked={params.get('inStock') === 'true'} onChange={(event) => update('inStock', event.target.checked ? 'true' : '')} />
        Sólo con stock
      </label>
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input
          type="checkbox"
          checked={lockedOffers || params.get('offers') === 'true'}
          disabled={lockedOffers}
          onChange={(event) => update('offers', event.target.checked ? 'true' : '')}
        />
        Sólo ofertas
      </label>
    </div>
  );

  return (
    <>
      <details className="group surface-card p-4 lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2 font-extrabold text-text">
            Filtros
            {activeFilterCount > 0 ? (
              <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-extrabold text-primary-contrast">
                {activeFilterCount}
              </span>
            ) : null}
          </span>
          <span className="flex items-center gap-1 text-xs font-semibold text-muted">
            <span className="group-open:hidden">Abrir</span>
            <span className="hidden group-open:inline">Cerrar</span>
            <ChevronIcon className="transition group-open:rotate-180" />
          </span>
        </summary>
        <div className="mt-4 border-t border-border pt-4">
          {renderFields('mobile')}
          <button
            type="button"
            onClick={clearFilters}
            className="mt-3 w-full rounded-base border border-border px-3 py-2 text-xs font-semibold text-muted transition hover:border-primary hover:text-primary-ink"
          >
            Limpiar filtros
          </button>
        </div>
      </details>

      <div className="surface-card hidden p-4 lg:block">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-extrabold">Filtros</h2>
          <button type="button" onClick={clearFilters} className="text-xs font-semibold text-muted hover:text-primary-ink">
            Limpiar
          </button>
        </div>
        <div className="mt-3">{renderFields('desktop')}</div>
      </div>
    </>
  );
}
