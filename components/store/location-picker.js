'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '@/lib/api';

const LocationMap = dynamic(() => import('./location-map-inner'), {
  ssr: false,
  loading: () => (
    <div className="flex h-64 items-center justify-center rounded-base border border-border text-sm text-muted">
      Cargando mapa…
    </div>
  ),
});

const DEFAULT_CENTER = { lat: -34.6037, lng: -58.3816 };

function toCoordinate(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function resolveCenter(origin) {
  const lat = toCoordinate(origin?.lat);
  const lng = toCoordinate(origin?.lng);
  if (lat === null || lng === null) return DEFAULT_CENTER;
  return { lat, lng };
}

function PinIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function MapIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2z" />
      <path d="M9 4v14M15 6v14" />
    </svg>
  );
}

function SearchIcon({ className = 'h-4 w-4' }) {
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
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export default function LocationPicker({ origin, value, onPick }) {
  const [mapOpen, setMapOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [error, setError] = useState('');
  const [label, setLabel] = useState('');
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const requestRef = useRef(0);
  const searchRequestRef = useRef(0);
  const timerRef = useRef(null);
  const skipSearchRef = useRef(false);
  const containerRef = useRef(null);

  const center = resolveCenter(origin);
  const lat = toCoordinate(value?.lat);
  const lng = toCoordinate(value?.lng);

  useEffect(() => {
    if (lat === null || lng === null) {
      setSelected(null);
      return;
    }
    setSelected({ lat, lng });
  }, [lat, lng]);

  useEffect(
    () => () => {
      clearTimeout(timerRef.current);
    },
    []
  );

  useEffect(() => {
    if (!showResults) return undefined;
    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setShowResults(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [showResults]);

  useEffect(() => {
    if (skipSearchRef.current) {
      skipSearchRef.current = false;
      return undefined;
    }

    const trimmed = query.trim();
    if (trimmed.length < 4) {
      setSuggestions([]);
      setSearching(false);
      setSearched(false);
      setShowResults(false);
      return undefined;
    }

    setSearching(true);
    setSearched(false);
    const timer = window.setTimeout(async () => {
      const requestId = searchRequestRef.current + 1;
      searchRequestRef.current = requestId;
      try {
        const data = await apiFetch(
          `/api/storefront/shipping/address-search?q=${encodeURIComponent(trimmed)}`
        );
        if (searchRequestRef.current !== requestId) return;
        const items = Array.isArray(data.items) ? data.items : [];
        setSuggestions(items);
        setSearched(true);
        setShowResults(true);
      } catch (requestError) {
        if (searchRequestRef.current !== requestId) return;
        setSuggestions([]);
        setSearched(true);
        setShowResults(true);
      } finally {
        if (searchRequestRef.current === requestId) setSearching(false);
      }
    }, 550);

    return () => window.clearTimeout(timer);
  }, [query]);

  const resolveCoordinates = async (nextLat, nextLng, source = 'map') => {
    const requestId = requestRef.current + 1;
    requestRef.current = requestId;
    setResolving(true);
    setError('');

    try {
      const data = await apiFetch(
        `/api/storefront/shipping/reverse-geocode?lat=${encodeURIComponent(nextLat)}&lng=${encodeURIComponent(nextLng)}`
      );
      if (requestRef.current !== requestId) return;

      const location = data.location || {};
      setLabel(location.displayName || '');
      onPick({ ...location, lat: nextLat, lng: nextLng, source });
    } catch (requestError) {
      if (requestRef.current !== requestId) return;
      setError(
        requestError.message ||
          'No pudimos obtener la dirección. Completá calle, número y localidad manualmente.'
      );
      onPick({ lat: nextLat, lng: nextLng, source });
    } finally {
      if (requestRef.current === requestId) setResolving(false);
    }
  };

  const useCurrentLocation = () => {
    setError('');

    if (!navigator.geolocation) {
      setError(
        'Tu navegador no permite obtener la ubicación actual. Podés buscar tu dirección o marcar el punto en el mapa.'
      );
      return;
    }

    setLocating(true);
    setMapOpen(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextLat = position.coords.latitude;
        const nextLng = position.coords.longitude;
        setLocating(false);
        setSelected({ lat: nextLat, lng: nextLng });
        resolveCoordinates(nextLat, nextLng, 'geolocation');
      },
      (geoError) => {
        setLocating(false);
        setError(
          geoError.code === geoError.PERMISSION_DENIED
            ? 'No diste permiso para usar tu ubicación. Podés buscar tu dirección o marcarla en el mapa.'
            : 'No pudimos obtener tu ubicación. Buscá tu dirección o marcala en el mapa.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleMapPick = (nextLat, nextLng) => {
    setSelected({ lat: nextLat, lng: nextLng });
    setLabel('');
    setError('');
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => resolveCoordinates(nextLat, nextLng, 'map'), 600);
  };

  const selectSuggestion = (item) => {
    if (!item) return;
    setSelected({ lat: item.lat, lng: item.lng });
    setLabel(item.displayName || '');
    setError('');
    setSuggestions([]);
    setShowResults(false);
    setSearched(false);
    const short = item.label || [item.street, item.number].filter(Boolean).join(' ') || item.displayName || '';
    skipSearchRef.current = true;
    setQuery(short);
    onPick({ ...item, source: 'search' });
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (suggestions.length) selectSuggestion(suggestions[0]);
    } else if (event.key === 'Escape') {
      setShowResults(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="mt-4 rounded-2xl border border-brand-ink/10 bg-brand-cream/40 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-orange-ink">
            Autocompletar dirección
          </p>
          <p className="mt-1 text-xs leading-5 text-brand-ink/70">
            Buscá calle y altura, usá tu ubicación actual o elegí el punto en el mapa. Después
            podés corregir los datos si hace falta.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={useCurrentLocation}
            disabled={locating || resolving}
            className="inline-flex items-center gap-1.5 rounded-full bg-brand-ink px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-brand-purple-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            <PinIcon className="h-3.5 w-3.5" />
            {locating ? 'Buscando ubicación…' : 'Usar mi ubicación'}
          </button>
          <button
            type="button"
            onClick={() => setMapOpen((current) => !current)}
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-ink/10 bg-white px-3.5 py-2 text-xs font-extrabold text-brand-ink transition hover:border-brand-orange hover:text-brand-orange-ink"
          >
            <MapIcon className="h-3.5 w-3.5" />
            {mapOpen ? 'Ocultar mapa' : 'Elegir en el mapa'}
          </button>
        </div>
      </div>

      <div className="mt-3">
        <label htmlFor="address-search-input" className="sr-only">
          Buscar dirección
        </label>
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-ink/70" />
          <input
            id="address-search-input"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleSearchKeyDown}
            onFocus={() => {
              if (suggestions.length) setShowResults(true);
            }}
            placeholder="Ej: Av. Rivadavia 1234, Caballito"
            autoComplete="off"
            role="combobox"
            aria-expanded={showResults && suggestions.length > 0}
            aria-controls="address-suggestions"
            aria-autocomplete="list"
            className="field-input h-11 pl-10 pr-10 text-sm"
          />
          {searching ? (
            <span
              className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-brand-ink/15 border-t-brand-orange"
              aria-hidden="true"
            />
          ) : null}
        </div>

        {showResults && suggestions.length ? (
          <ul
            id="address-suggestions"
            role="listbox"
            className="mt-1.5 max-h-64 overflow-y-auto rounded-2xl border border-brand-ink/10 bg-white p-1.5 shadow-lift"
          >
            {suggestions.map((item, index) => (
              <li key={`${item.lat}-${item.lng}-${index}`} role="option" aria-selected="false">
                <button
                  type="button"
                  onClick={() => selectSuggestion(item)}
                  className="flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition hover:bg-brand-cream/70"
                >
                  <PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange-ink" />
                  <span className="min-w-0">
                    <span className="block text-sm font-extrabold leading-tight text-brand-ink">
                      {item.label || item.street || item.displayName}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] font-semibold text-brand-ink/70">
                      {item.displayName}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        {showResults && searched && !searching && !suggestions.length ? (
          <p className="mt-2 text-xs leading-5 text-brand-ink/70">
            No encontramos esa dirección. Probá escribir calle y altura (ej: Av. Rivadavia 1234),
            o marcala en el mapa.
          </p>
        ) : null}
      </div>

      {resolving ? (
        <p className="mt-2 text-center text-xs font-semibold text-brand-purple-ink">
          Buscando la dirección…
        </p>
      ) : null}
      {label ? (
        <p className="mt-2 rounded-xl bg-brand-mint/70 px-3 py-2 text-xs leading-5 text-brand-teal-ink">
          <strong className="font-extrabold">Ubicación detectada:</strong> {label}
        </p>
      ) : null}
      {error ? (
        <p
          role="alert"
          className="mt-2 rounded-xl border border-brand-coral/20 bg-brand-rose/50 px-3 py-2 text-xs leading-5 text-brand-coral-ink"
        >
          {error}
        </p>
      ) : null}

      {mapOpen ? (
        <div className="z-0 mt-3 overflow-hidden rounded-2xl border border-brand-ink/10 bg-white p-2">
          <LocationMap center={center} selected={selected} onPick={handleMapPick} />
          <p className="px-1 pt-2 text-center text-[11px] leading-4 text-brand-ink/70">
            Tocá el punto exacto de tu casa o edificio y completamos la dirección automáticamente.
          </p>
        </div>
      ) : null}
    </div>
  );
}
