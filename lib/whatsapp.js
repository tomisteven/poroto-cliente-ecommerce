export function buildWhatsAppUrl(site, message = '') {
  let digits = String(site?.whatsapp?.number || site?.business?.whatsapp || '').replace(
    /\D/g,
    ''
  );
  if (!digits) return null;
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('0')) digits = digits.replace(/^0+/, '');
  if (digits.length === 10) digits = `549${digits}`;
  const query = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${query}`;
}
