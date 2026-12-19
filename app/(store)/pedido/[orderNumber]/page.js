import { redirect } from 'next/navigation';

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function LegacyOrderPage({ params, searchParams }) {
  const [{ orderNumber }, query] = await Promise.all([params, searchParams]);
  const search = new URLSearchParams();
  Object.entries(query || {}).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value
        .filter((item) => item !== null && item !== undefined)
        .forEach((item) => search.append(key, String(item)));
    } else if (value !== null && value !== undefined) {
      search.set(key, String(value));
    }
  });
  const qs = search.toString();
  const number = encodeURIComponent(String(orderNumber || '').trim().toUpperCase());
  redirect(`/seguimiento/${number}${qs ? `?${qs}` : ''}`);
}
