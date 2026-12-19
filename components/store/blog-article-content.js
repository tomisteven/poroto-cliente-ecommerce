'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

export default function BlogArticleContent({ html }) {
  const contentRef = useRef(null);
  const [toc, setToc] = useState([]);
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    const root = contentRef.current;
    if (!root) return;
    const headings = [...root.querySelectorAll('h2')];
    const items = headings
      .map((heading, index) => {
        const text = heading.textContent.replace(/\s+/g, ' ').trim();
        if (!text) return null;
        const id = heading.id || `seccion-${index + 1}`;
        heading.id = id;
        return { id, text };
      })
      .filter(Boolean);
    setToc(items);
    setActiveId(items[0]?.id || '');
  }, [html]);

  useEffect(() => {
    const updateProgress = () => {
      const documentElement = document.documentElement;
      const total = documentElement.scrollHeight - window.innerHeight;
      const current = total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0;
      setProgress(current);
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  useEffect(() => {
    if (!toc.length) return undefined;
    const updateActive = () => {
      const documentElement = document.documentElement;
      const atBottom =
        window.innerHeight + window.scrollY >= documentElement.scrollHeight - 4;
      if (atBottom) {
        const lastId = toc[toc.length - 1].id;
        setActiveId((previous) => (previous === lastId ? previous : lastId));
        return;
      }
      let current = toc[0].id;
      for (const item of toc) {
        const heading = document.getElementById(item.id);
        if (!heading) continue;
        if (heading.getBoundingClientRect().top <= 170) current = item.id;
        else break;
      }
      setActiveId((previous) => (previous === current ? previous : current));
    };
    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive);
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, [toc]);

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-1 bg-transparent" aria-hidden="true">
        <div
          className="h-full bg-gradient-to-r from-brand-orange via-brand-sun to-brand-teal transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div
        className={`grid gap-8 ${
          toc.length > 1 ? 'lg:grid-cols-[minmax(0,1fr)_250px]' : ''
        }`}
      >
        <div className="min-w-0">
          {toc.length > 1 ? (
            <details className="mb-6 rounded-[1.25rem] border border-brand-ink/5 bg-white p-4 shadow-soft lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-extrabold uppercase tracking-[0.14em] text-brand-orange-ink [&::-webkit-details-marker]:hidden">
                En esta nota
                <span className="text-base font-light text-brand-ink/50" aria-hidden="true">
                  +
                </span>
              </summary>
              <ol className="mt-3 space-y-2.5 text-sm font-semibold text-brand-ink/75">
                {toc.map((item, index) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} className="flex gap-2 leading-5 hover:text-brand-orange-ink">
                      <span className="text-[10px] font-black text-brand-orange-ink/70">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      {item.text}
                    </a>
                  </li>
                ))}
              </ol>
            </details>
          ) : null}

          <div
            ref={contentRef}
            className="blog-article"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>

        {toc.length > 1 ? (
          <aside className="hidden lg:block">
            <nav
              className="sticky top-28 rounded-[1.5rem] border border-brand-ink/5 bg-white p-5 shadow-soft"
              aria-label="Secciones de la nota"
            >
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-orange-ink">
                En esta nota
              </p>
              <ol className="mt-3 space-y-2.5 text-sm">
                {toc.map((item, index) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className={`flex gap-2 leading-5 transition ${
                        activeId === item.id
                          ? 'font-extrabold text-brand-orange-ink'
                          : 'font-semibold text-brand-ink/65 hover:text-brand-ink'
                      }`}
                    >
                      <span className="text-[10px] font-black text-brand-orange-ink/70">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      {item.text}
                    </a>
                  </li>
                ))}
              </ol>
              <div className="mt-5 border-t border-brand-ink/5 pt-4">
                <p className="text-xs font-extrabold text-brand-ink">Seguí leyendo</p>
                <Link
                  href="/blog"
                  className="mt-2 inline-flex text-xs font-bold text-brand-orange-ink hover:underline"
                >
                  Ver todas las notas →
                </Link>
              </div>
            </nav>
          </aside>
        ) : null}
      </div>
    </>
  );
}
