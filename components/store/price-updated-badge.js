'use client';

import { useEffect, useState } from 'react';

const PRICE_TIME_ZONE = 'America/Argentina/Buenos_Aires';
const listeners = new Set();
let ticker = null;
let lastDateKey = '';

function getArgentinaDateKey() {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: PRICE_TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const read = (type) => parts.find((part) => part.type === type)?.value || '';
    const key = `${read('year')}-${read('month')}-${read('day')}`;
    if (/^\d{4}-\d{2}-\d{2}$/.test(key)) return key;
  } catch (error) {
    // Si el navegador no soporta la zona horaria, usamos la fecha local.
  }
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function notifyDateChange() {
  const key = getArgentinaDateKey();
  if (key === lastDateKey) return;
  lastDateKey = key;
  listeners.forEach((listener) => listener(key));
}

function subscribeToDate(listener) {
  listeners.add(listener);
  if (!ticker) {
    lastDateKey = getArgentinaDateKey();
    ticker = window.setInterval(notifyDateChange, 60000);
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size && ticker) {
      window.clearInterval(ticker);
      ticker = null;
    }
  };
}

function formatDateLabel(key) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key || ''));
  if (!match) return '';
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function CalendarCheckIcon({ className = 'h-3 w-3' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
      <path d="m9 15 2 2 4-4" />
    </svg>
  );
}

export default function PriceUpdatedBadge({ date = '', variant = 'card', className = '' }) {
  const [today, setToday] = useState('');

  useEffect(() => {
    setToday(getArgentinaDateKey());
    return subscribeToDate(setToday);
  }, []);

  const dateKey = today || date || getArgentinaDateKey();
  const label = formatDateLabel(dateKey);
  if (!label) return null;

  const title = `Precio actualizado al ${label}`;

  if (variant === 'detail') {
    return (
      <span
        title={title}
        className={`inline-flex items-center gap-2 rounded-full border border-brand-teal/25 bg-brand-mint px-3 py-1.5 text-xs font-extrabold leading-4 text-brand-teal-ink shadow-sm ${className}`}
      >
        <span
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-teal text-white"
          aria-hidden="true"
        >
          <CalendarCheckIcon className="h-3 w-3" />
        </span>
        <span suppressHydrationWarning>Precio actualizado al {label}</span>
      </span>
    );
  }

  return (
    <span
      title={title}
      className={`inline-flex max-w-full items-center gap-1 rounded-full bg-brand-mint/80 px-2 py-0.5 text-[9px] font-extrabold leading-3 text-brand-teal-ink sm:text-[10px] sm:leading-4 ${className}`}
    >
      <CalendarCheckIcon className="h-3 w-3 shrink-0" />
      <span className="truncate" suppressHydrationWarning>
        Actualizado {label}
      </span>
    </span>
  );
}
