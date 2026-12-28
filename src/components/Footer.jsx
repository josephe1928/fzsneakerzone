import { Logo } from './Logo';

/**
 * Clean inline SVG icons for Instagram, TikTok, and Facebook
 * (TikTok is not included in lucide-react standard icons).
 */
function InstagramIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

/**
 * Clean deep-black footer with white logo, dynamic social links from Store Settings,
 * and copyright notice.
 */
export function Footer({ settings, onOpenAdmin }) {
  const shopName = settings.shopName || 'fzsneakerzone';

  const socials = [
    { id: 'instagram', label: 'Instagram', url: settings.instagramUrl, icon: <InstagramIcon /> },
    { id: 'tiktok', label: 'TikTok', url: settings.tiktokUrl, icon: <TikTokIcon /> },
    { id: 'facebook', label: 'Facebook', url: settings.facebookUrl, icon: <FacebookIcon /> },
  ].filter((item) => Boolean(item.url?.trim()));

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Logo variant="light" height={24} shopName={shopName} />
          <p className="footer-tagline">
            Minimalist monochrome sneakers &amp; streetwear essentials. Fast delivery across all 58 wilayas.
          </p>
        </div>

        {socials.length > 0 && (
          <div className="footer-socials" aria-label="Social media links">
            {socials.map((s) => (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="social-link"
                aria-label={s.label}
              >
                {s.icon}
                <span className="social-label">{s.label}</span>
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="container footer-bottom">
        <span>© 2026 {shopName}. All rights reserved.</span>
        <button type="button" className="footer-admin-link" onClick={onOpenAdmin}>
          Admin Panel
        </button>
      </div>
    </footer>
  );
}
