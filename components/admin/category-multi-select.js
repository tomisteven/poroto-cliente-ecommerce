'use client';

function categoryLabel(category) {
  const parent = category?.parent?.name || category?.parentName || '';
  return `${parent ? `${parent} / ` : ''}${category?.name || 'Categoría'}`;
}

function CategoryMultiSelect({
  id,
  value = [],
  categories = [],
  onChange,
  disabled = false,
  compact = false,
}) {
  const selected = [...new Set((value || []).map((item) => String(item)).filter(Boolean))];
  const categoryById = new Map(
    categories.map((category) => [String(category.id), category])
  );
  const selectedSet = new Set(selected);
  const available = categories.filter((category) => !selectedSet.has(String(category.id)));

  const addCategory = (categoryId) => {
    const next = String(categoryId || '').trim();
    if (!next || selectedSet.has(next)) return;
    onChange([...selected, next]);
  };

  const removeCategory = (categoryId) => {
    onChange(selected.filter((item) => item !== categoryId));
  };

  const makePrimary = (categoryId) => {
    if (selected[0] === categoryId) return;
    onChange([categoryId, ...selected.filter((item) => item !== categoryId)]);
  };

  return (
    <div className={compact ? '' : 'rounded-base border border-border bg-background p-3'}>
      <div className="flex flex-wrap gap-1.5">
        {selected.length ? (
          selected.map((categoryId, index) => {
            const category = categoryById.get(categoryId);
            const label = category ? categoryLabel(category) : categoryId;
            const isPrimary = index === 0;
            return (
              <span
                key={categoryId}
                className={`inline-flex max-w-full items-center gap-1 rounded-full border py-1 pl-2.5 pr-1 text-xs ${
                  isPrimary
                    ? 'border-primary/50 bg-primary/10 font-bold text-text'
                    : 'border-border bg-surface font-semibold text-text'
                }`}
              >
                <button
                  type="button"
                  onClick={() => makePrimary(categoryId)}
                  disabled={disabled || isPrimary}
                  title={isPrimary ? 'Categoría principal' : 'Usar como categoría principal'}
                  aria-label={
                    isPrimary
                      ? `${label} (categoría principal)`
                      : `Usar ${label} como categoría principal`
                  }
                  className="inline-flex min-w-0 items-center gap-1 text-left disabled:cursor-default"
                >
                  {isPrimary ? <span aria-hidden="true">★</span> : null}
                  <span className="truncate">{label}</span>
                </button>
                <button
                  type="button"
                  onClick={() => removeCategory(categoryId)}
                  disabled={disabled}
                  aria-label={`Quitar ${label}`}
                  title="Quitar categoría"
                  className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-sm leading-none text-muted transition hover:bg-error/10 hover:text-error disabled:cursor-not-allowed disabled:opacity-50"
                >
                  ×
                </button>
              </span>
            );
          })
        ) : (
          <span className="text-xs font-medium text-muted">Sin categoría</span>
        )}
      </div>

      <div className="mt-2">
        <select
          id={id}
          value=""
          onChange={(event) => addCategory(event.target.value)}
          disabled={disabled || !available.length}
          aria-label="Agregar categoría"
          className={`field-input py-2 text-xs ${
            compact ? 'sm:max-w-[260px]' : ''
          }`}
        >
          <option value="">
            {available.length
              ? 'Agregar categoría...'
              : categories.length
                ? 'Ya tiene todas las categorías'
                : 'No hay categorías creadas'}
          </option>
          {available.map((category) => (
            <option key={category.id} value={category.id}>
              {categoryLabel(category)}
              {category.isActive === false ? ' (inactiva)' : ''}
            </option>
          ))}
        </select>
      </div>

      {!compact ? (
        <p className="mt-2 text-[11px] leading-4 text-muted">
          Podés asignar varias categorías. La primera (★) es la principal y se usa en la
          ficha del producto, las migas de pan y Google Merchant. Tocá el nombre de otra
          categoría para marcarla como principal.
        </p>
      ) : null}
    </div>
  );
}

export default CategoryMultiSelect;
