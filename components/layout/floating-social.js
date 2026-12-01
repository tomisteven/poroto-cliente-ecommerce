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

function TikTokIcon(props) {
  return (
    <Icon {...props}>
      <path d="M14 4v9.2a4.3 4.3 0 1 1-3.6-4.2" />
      <path d="M14 4c.4 2.4 1.9 4 4.3 4.4" />
      <circle cx="5.7" cy="13.2" r="3.3" />
    </Icon>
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
