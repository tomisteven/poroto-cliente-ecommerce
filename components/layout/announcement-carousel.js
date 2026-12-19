'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

export default function AnnouncementCarousel({ items = [] }) {
  const announcements = useMemo(
    () => items.filter((item) => item?.title || item?.text),
    [items]
  );
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const activeDuration = Math.min(
    60,
    Math.max(1, Number(announcements[index]?.duration) || 2)
  );

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (announcements.length <= 1) setIndex(0);
    else setIndex((current) => Math.min(current, announcements.length - 1));
  }, [announcements.length]);

  useEffect(() => {
    if (announcements.length <= 1 || paused || reducedMotion) return undefined;
    const timer = window.setTimeout(() => {
      setIndex((current) => (current + 1) % announcements.length);
    }, activeDuration * 1000);
    return () => window.clearTimeout(timer);
  }, [activeDuration, announcements.length, index, paused, reducedMotion]);

  if (!announcements.length) return null;

  return (
    <div
      className="relative overflow-hidden bg-gradient-to-r from-brand-orange via-[#fb7735] to-brand-coral text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      aria-label="Anuncios de la tienda"
    >
      <span
        className="pointer-events-none absolute -left-10 top-1/2 h-16 w-44 -translate-y-1/2 rounded-full bg-white/20 blur-2xl"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute left-1/3 top-1/2 h-14 w-32 -translate-y-1/2 rounded-full bg-brand-sun/30 blur-2xl"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -right-8 top-1/2 h-16 w-40 -translate-y-1/2 rounded-full bg-white/15 blur-2xl"
        aria-hidden="true"
      />
      <div className="container-page relative flex h-9 items-center sm:h-10">
        <div className="w-full overflow-hidden">
          <div
            className="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {announcements.map((item, itemIndex) => {
              const title = item.title || item.text;
              const detail = item.title ? item.text : '';
              const content = (
                <span className="flex min-w-0 items-center justify-center gap-1.5">
                  <span className="truncate font-extrabold tracking-[0.01em] text-white [text-shadow:0_1px_2px_rgba(120,45,0,0.28)]">
                    {title}
                  </span>
                  {detail ? (
                    <span className="hidden truncate font-semibold text-white/85 sm:inline">
                      · {detail}
                    </span>
                  ) : null}
                </span>
              );

              return (
                <div
                  key={item.id || itemIndex}
                  className="w-full shrink-0 pl-4 pr-32 text-center text-xs leading-none sm:px-36 sm:text-sm"
                  aria-hidden={itemIndex !== index}
                >
                  {item.link ? (
                    <Link
                      href={item.link}
                      className="block truncate transition hover:underline hover:decoration-white/85 hover:decoration-2 hover:underline-offset-4"
                      title={title}
                      tabIndex={itemIndex === index ? 0 : -1}
                    >
                      {content}
                    </Link>
                  ) : (
                    <p className="truncate" title={title}>{content}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {announcements.length > 1 ? (
          <div className="absolute right-0 flex items-center gap-0.5 sm:gap-1">
            {announcements.map((item, itemIndex) => (
              <button
                key={item.id || itemIndex}
                type="button"
                onClick={() => setIndex(itemIndex)}
                className="group flex h-6 w-6 items-center justify-center rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-orange sm:h-7 sm:w-7"
                aria-label={`Ver anuncio ${itemIndex + 1}`}
                aria-current={itemIndex === index}
              >
                <span
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    itemIndex === index
                      ? 'w-5 bg-white shadow-[0_0_10px_rgba(255,255,255,0.65)]'
                      : 'w-1.5 bg-white/45 group-hover:bg-white/80'
                  }`}
                />
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
