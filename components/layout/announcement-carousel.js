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
      className="bg-primary text-primary-contrast"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      aria-label="Anuncios de la tienda"
    >
      <div className="container-page relative flex h-9 items-center">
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
                  <span className="truncate">{title}</span>
                  {detail ? (
                    <span className="hidden truncate text-primary-contrast/80 sm:inline">
                      · {detail}
                    </span>
                  ) : null}
                </span>
              );

              return (
                <div
                  key={item.id || itemIndex}
                  className="w-full shrink-0 pl-4 pr-32 text-center text-[11px] font-semibold sm:px-36 sm:text-sm"
                  aria-hidden={itemIndex !== index}
                >
                  {item.link ? (
                    <Link
                      href={item.link}
                      className="block truncate hover:underline"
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
          <div className="absolute right-0 flex items-center gap-0.5">
            {announcements.map((item, itemIndex) => (
              <button
                key={item.id || itemIndex}
                type="button"
                onClick={() => setIndex(itemIndex)}
                className="flex h-7 w-7 items-center justify-center rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-contrast focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                aria-label={`Ver anuncio ${itemIndex + 1}`}
                aria-current={itemIndex === index}
              >
                <span
                  className={`h-1.5 rounded-full transition-all ${
                    itemIndex === index
                      ? 'w-4 bg-primary-contrast'
                      : 'w-1.5 bg-primary-contrast/50'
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
