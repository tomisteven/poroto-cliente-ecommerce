export default function AdminLoading() {
  return (
    <div
      className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4"
      role="status"
      aria-live="polite"
    >
      <span
        className="h-10 w-10 animate-spin rounded-full border-[3px] border-brand-ink/10 border-t-brand-orange"
        aria-hidden="true"
      />
      <p className="text-sm font-bold text-brand-ink/65">Cargando panel…</p>
    </div>
  );
}
