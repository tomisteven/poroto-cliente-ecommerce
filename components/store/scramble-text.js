'use client';

import { useEffect, useRef, useState } from 'react';

const SCRAMBLE_CHARS = '!<>-_\\/[]{}—=+*^?#';

export default function ScrambleText({
  text = '',
  as: Tag = 'span',
  className = '',
  style,
  duration = 900,
  delay = 0,
  chars = SCRAMBLE_CHARS,
}) {
  const [output, setOutput] = useState(text);
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || !text) {
      setOutput(text);
      return undefined;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setOutput(text);
      return undefined;
    }

    let frame = 0;
    let started = false;

    const start = () => {
      if (started) return;
      started = true;
      const startTime = performance.now() + delay;

      const tick = (now) => {
        if (now < startTime) {
          frame = requestAnimationFrame(tick);
          return;
        }

        const progress = Math.min((now - startTime) / Math.max(duration, 1), 1);
        const revealed = Math.floor(progress * text.length);
        let next = '';

        for (let index = 0; index < text.length; index += 1) {
          const character = text[index];
          if (character === ' ' || character === '\n') {
            next += character;
          } else if (index < revealed) {
            next += character;
          } else {
            next += chars[Math.floor(Math.random() * chars.length)];
          }
        }

        setOutput(progress >= 1 ? text : next);
        if (progress < 1) frame = requestAnimationFrame(tick);
      };

      frame = requestAnimationFrame(tick);
    };

    if (typeof IntersectionObserver === 'undefined') {
      start();
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          start();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [chars, delay, duration, text]);

  return (
    <Tag ref={ref} className={className} style={style} aria-label={text}>
      {output || '\u00A0'}
    </Tag>
  );
}
