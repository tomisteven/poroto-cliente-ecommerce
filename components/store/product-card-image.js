'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { optimizedImageSrcSet, optimizedImageUrl } from '@/lib/images';

export default function ProductCardImage({ href, images = [], name = 'Producto' }) {
  const uniqueImages = Array.isArray(images)
    ? [...new Map(images.filter((image) => image?.url).map((image) => [image.url, image])).values()]
    : [];
  const items = uniqueImages.slice(0, 2);
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(hover: hover)');
    const update = () => setCanHover(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  if (!items.length) {
    return (
      <Link href={href} className="relative flex h-full items-center justify-center text-4xl text-muted" aria-label={name}>
        🐾
        <span className="sr-only">Ver producto: {name}</span>
      </Link>
    );
  }

  const displayed = canHover && hovered && items.length > 1 ? 1 : active;

  return (
    <div
      className="h-full w-full"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Link href={href} className="relative block h-full w-full" aria-label={name}>
        <span className="sr-only">Ver producto: {name}</span>
        {items.map((image, index) => (
          <img
            key={image.publicId || image.url || index}
            src={optimizedImageUrl(image.url, 600)}
            srcSet={optimizedImageSrcSet(image.url, [300, 600])}
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 280px"
            alt={image.alt || `${name} - imagen ${index + 1}`}
            className={`absolute inset-0 h-full w-full object-contain p-2 transition duration-300 group-hover:scale-105 ${
              index === displayed ? 'opacity-100' : 'opacity-0'
            }`}
            loading="lazy"
            fetchPriority={index === 0 ? 'auto' : 'low'}
            decoding="async"
            draggable={false}
          />
        ))}
      </Link>

      {items.length > 1 ? (
        <div className="product-card__dots absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-border bg-background/90 px-1 py-0.5 shadow-sm backdrop-blur sm:hidden">
          {items.map((image, index) => (
            <button
              key={image.publicId || image.url || index}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Ver imagen ${index + 1} de ${items.length}`}
              aria-pressed={active === index}
              className="flex h-5 w-6 items-center justify-center rounded-full"
            >
              <span
                className={`h-1.5 w-4 rounded-full transition ${
                  active === index ? 'bg-primary' : 'bg-border'
                }`}
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
