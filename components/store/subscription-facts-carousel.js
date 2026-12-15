'use client';

import { useEffect, useState } from 'react';

const FACTS = [
  'Suscripción mensual = 1 BOX por semana (4 entregas al mes)',
  'Las cantidades de cada plan son por semana: Premium incluye 3 kg de piedritas, 1 kg de maderitas y 1 juguete por semana',
  'Planes desde $20.000 por mes',
  'En el BOX a medida elegís la frecuencia: cada 1, 2, 4, 6 u 8 semanas',
  'Envío gratis desde $30.000 por mes · Si no, $1.500 por zona',
  '25% OFF en tu BOX a medida, en cada entrega',
  'Piedritas, comida y accesorios para tu gato',
  'Cancela la suscripción cuando quieras sin costo adicional',
];

const ROTATION_MS = 3800;

export default function SubscriptionFactsCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduceMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (paused || reduceMotion) return undefined;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % FACTS.length);
    }, ROTATION_MS);
    return () => window.clearInterval(timer);
  }, [paused, reduceMotion]);

  return (
    <section
      aria-label="Información de suscripciones"
      className="-mb-16 border-t border-brand-ink/5 bg-white py-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="container-page">
        <div className="flex flex-col items-center gap-2.5">
          <div
            className="grid w-full"
            aria-live={paused ? 'polite' : 'off'}
            aria-atomic="true"
          >
            {FACTS.map((fact, i) => (
              <p
                key={fact}
                aria-hidden={i !== index}
                className={`col-start-1 row-start-1 flex items-center justify-center text-center text-sm font-extrabold leading-5 text-brand-ink transition-all duration-500 ease-out motion-reduce:transition-none sm:text-base ${
                  i === index
                    ? 'translate-y-0 opacity-100'
                    : 'pointer-events-none translate-y-2 opacity-0'
                }`}
              >
                {fact}
              </p>
            ))}
          </div>

          <div className="flex items-center gap-1.5" role="group" aria-label="Elegir mensaje">
            {FACTS.map((fact, i) => (
              <button
                key={fact}
                type="button"
                aria-label={`Ver mensaje ${i + 1}`}
                aria-current={i === index ? 'true' : undefined}
                onClick={() => setIndex(i)}
                className={`h-1.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/50 focus-visible:ring-offset-2 motion-reduce:transition-none ${
                  i === index
                    ? 'w-5 bg-brand-orange'
                    : 'w-1.5 bg-brand-ink/15 hover:bg-brand-ink/30'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
