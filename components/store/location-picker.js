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

export default function LocationPicker({ origin, value, onPick }) {
  const [mapOpen, setMapOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [error, setError] = useState('');
  const [label, setLabel] = useState('');
  const [selected, setSelected] = useState(null);
  const requestRef = useRef(0);
  const timerRef = useRef(null);

  const center = resolveCenter(origin);
  const lat = toCoordinate(value?.lat);
  const lng = toCoordinate(value?.lng);

  useEffect(() => {
    if (lat === null || lng === null) return;
    setSelected({ lat, lng });
  }, [lat, lng]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const resolveCoordinates = async (nextLat, nextLng) => {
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
      onPick({ ...location, lat: nextLat, lng: nextLng });
    } catch (requestError) {
      if (requestRef.current !== requestId) return;
      setError(
        requestError.message ||
          'No pudimos obtener la dirección. Completá calle, número y localidad manualmente.'
      );
      onPick({ lat: nextLat, lng: nextLng });
    } finally {
      if (requestRef.current === requestId) setResolving(false);
    }
  };

  const useCurrentLocation = () => {
    setError('');

    if (!navigator.geolocation) {
      setError(
        'Tu navegador no permite obtener la ubicación actual. Podés marcar la dirección en el mapa.'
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
        resolveCoordinates(nextLat, nextLng);
      },
      (geoError) => {
        setLocating(false);
        setError(
          geoError.code === geoError.PERMISSION_DENIED
            ? 'No diste permiso para usar tu ubicación. Podés marcarla manualmente en el mapa.'
            : 'No pudimos obtener tu ubicación. Marcá la dirección en el mapa.'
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
    timerRef.current = setTimeout(() => resolveCoordinates(nextLat, nextLng), 600);
  };

  return (
    <div className="mt-4 space-y-3 border-t border-border pt-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-primary">Ubicación en el mapa</p>
          <p className="text-xs text-muted">
            Usá tu ubicación o tocá el mapa para completar la dirección automáticamente.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn-outline px-3 py-2 text-xs sm:text-sm"
            onClick={useCurrentLocation}
            disabled={locating || resolving}
          >
            {locating ? 'Buscando…' : 'Usar mi ubicación'}
          </button>
          <button
            type="button"
            className="btn-outline px-3 py-2 text-xs sm:text-sm"
            onClick={() => setMapOpen((current) => !current)}
          >
            {mapOpen ? 'Ocultar mapa' : 'Marcar en mapa'}
          </button>
        </div>
      </div>

      {resolving ? (
        <p className="text-xs text-primary text-center">Buscando la dirección…</p>
      ) : null}
      {label ? (
        <p className="text-xs text-muted text-center">Ubicación detectada: {label}</p>
      ) : null}
      {error ? (
        <p className="text-xs text-error text-center">{error}</p>
      ) : null}

      {mapOpen ? (
        <div className="z-0 overflow-hidden rounded-card border border-border mt-2">
          <LocationMap center={center} selected={selected} onPick={handleMapPick} />
          <p className="text-xs text-muted text-center mt-2">
            Tocá el punto exacto de tu casa o edificio.
          </p>
        </div>
      ) : null}
    </div>
  );
}
