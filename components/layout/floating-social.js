function Icon({ children, className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function InstagramIcon(props) {
  return (
    <Icon {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </Icon>
  );
}

function WhatsAppIcon(props) {
  return (
    <Icon {...props}>
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z" />
      <path d="M9 9.7c.3 2.3 2.4 4.4 4.7 4.7l.9-1 1.9 1c-.3 1.1-1.2 1.9-2.3 1.9-3.1 0-5.6-2.5-5.6-5.6 0-1.1.8-2 1.9-2.3l1 1.9z" />
    </Icon>
  );
}

function TikTokIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  );
}

function SocialLink({ href, label, className, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className={`group relative flex h-11 w-11 items-center justify-center rounded-full text-white shadow-sm ring-1 ring-black/5 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg ${className}`}
    >
      {children}
      <span className="sr-only">{label}</span>
      <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full bg-text px-3 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition group-hover:opacity-100 sm:block">
        {label}
      </span>
    </a>
  );
}

export default function FloatingSocial({ instagramUrl, whatsappUrl, tiktokUrl }) {
  const links = [
    instagramUrl
      ? {
          key: 'instagram',
          label: 'Instagram',
          href: instagramUrl,
          className: 'bg-gradient-to-br from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]',
          icon: <InstagramIcon />,
        }
      : null,
    whatsappUrl
      ? {
          key: 'whatsapp',
          label: 'WhatsApp',
          href: whatsappUrl,
          className: 'bg-[#25d366]',
          icon: <WhatsAppIcon />,
        }
      : null,
    tiktokUrl
      ? {
          key: 'tiktok',
          label: 'TikTok',
          href: tiktokUrl,
          className: 'bg-[#111111]',
          icon: <TikTokIcon />,
        }
      : null,
  ].filter(Boolean);

  if (!links.length) return null;

  return (
    <nav
      aria-label="Redes sociales"
      className="fixed bottom-4 right-3 z-40 flex flex-col gap-1.5 rounded-full border border-border bg-background/90 p-1.5 shadow-card backdrop-blur sm:bottom-6 sm:right-6"
    >
      {links.map((link) => (
        <SocialLink key={link.key} href={link.href} label={link.label} className={link.className}>
          {link.icon}
        </SocialLink>
      ))}
    </nav>
  );
}
