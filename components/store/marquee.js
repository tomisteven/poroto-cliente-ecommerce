const THEMES = {
  dark: 'bg-text text-white',
  primary: 'bg-primary text-primary-contrast',
  light: 'border-y border-border bg-surface text-text',
};

export default function Marquee({
  items = [],
  speed = 28,
  direction = 'left',
  theme = 'dark',
  className = '',
}) {
  const texts = (items || []).map((item) => String(item || '').trim()).filter(Boolean);
  if (!texts.length) return null;

  const repeated = [...texts, ...texts];

  return (
    <div
      className={`marquee relative overflow-hidden ${THEMES[theme] || THEMES.dark} ${className}`}
      aria-label={texts.join(' · ')}
    >
      <div
        className="marquee-track flex w-max items-center gap-0 py-3.5"
        style={{
          animationDuration: `${Math.max(Number(speed) || 28, 8)}s`,
          animationDirection: direction === 'right' ? 'reverse' : 'normal',
        }}
      >
        {repeated.map((text, index) => (
          <span
            key={`${text}-${index}`}
            className="inline-flex shrink-0 items-center gap-4 px-4 text-xs font-extrabold uppercase tracking-[0.18em] sm:text-sm"
            aria-hidden={index >= texts.length ? 'true' : undefined}
          >
            <span>{text}</span>
            <span className="opacity-60" aria-hidden="true">✦</span>
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-black/15 to-transparent" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-black/15 to-transparent" aria-hidden="true" />
    </div>
  );
}
