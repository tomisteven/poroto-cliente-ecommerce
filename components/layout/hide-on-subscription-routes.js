'use client';

import { usePathname } from 'next/navigation';

export default function HideOnSubscriptionRoutes({ children }) {
  const pathname = usePathname() || '';
  if (pathname === '/suscripcion' || pathname.startsWith('/suscripcion/')) {
    return null;
  }
  return children;
}
