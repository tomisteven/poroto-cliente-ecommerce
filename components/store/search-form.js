'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

export default function SearchForm({ compact = false }) {
  const router = useRouter();
  const params = useSearchParams();
  const [value, setValue] = useState(params.get('q') || '');

  return (
    <form
      className={compact ? 'flex w-full gap-2' : 'flex w-full max-w-xl gap-2'}
      onSubmit={(event) => {
        event.preventDefault();
        const query = value.trim();
        router.push(query ? `/buscar?q=${encodeURIComponent(query)}` : '/productos');
      }}
      role="search"
    >
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Buscar alimento, accesorios..."
        className="field-input"
        aria-label="Buscar productos"
      />
      <button type="submit" className="btn-primary shrink-0">Buscar</button>
    </form>
  );
}
