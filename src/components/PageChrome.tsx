import { useState } from 'react';
import { Globe, Mail, MapPin, Menu, Phone, Clock, X } from 'lucide-react';
import type {
  LogoMarkStyle,
  PageBrandingConfig,
  PageDocument,
  PageFooterColumn,
  PageHeaderLink,
  PaletteId,
  SocialLinkItem,
  SocialPlatform,
} from '../types/page';
import { PALETTE_MAP, sanitizeMediaUrl } from '../lib/theme';
import { ResilientImage } from './ResilientImage';

function getAccentHex(paletteId: PaletteId): string {
  switch (paletteId) {
    case 'alabaster-teal':
      return '#0F766E';
    case 'obsidian-amber':
      return '#D97706';
    case 'limestone-lagoon':
      return '#0E7490';
    case 'ivory-pine':
      return '#14532D';
    case 'stone-cobalt':
    default:
      return '#1E3A8A';
  }
}

export function BrandLogoMark({
  name,
  palette,
  logoUrl,
  style = 'arch',
  size = 'md',
}: {
  name: string;
  palette: PaletteId;
  logoUrl?: string;
  style?: LogoMarkStyle;
  size?: 'sm' | 'md' | 'lg';
}) {
  const safeLogo = sanitizeMediaUrl(logoUrl);
  const dimClass =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-10 h-10' : 'w-8 h-8';

  if (safeLogo) {
    return (
      <div className={`${dimClass} rounded-lg overflow-hidden shrink-0 border border-black/10`}>
        <ResilientImage
          src={safeLogo}
          alt={`${name} logo`}
          className="w-full h-full object-cover"
          priority
        />
      </div>
    );
  }

  const accentHex = getAccentHex(palette);
  const initial = (name.trim()[0] || 'F').toUpperCase();

  return (
    <span
      aria-hidden="true"
      className={`${dimClass} rounded-lg inline-flex items-center justify-center shrink-0`}
      style={{ backgroundColor: accentHex, color: '#ffffff' }}
    >
      {style === 'arch' ? (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M5 20V11a7 7 0 0 1 14 0v9" />
          <path d="M9 20v-6a3 3 0 0 1 6 0v6" />
        </svg>
      ) : style === 'botanical' ? (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 20V7" />
          <path d="M12 13c-4 0-6-3-6-6 3 0 6 2 6 6Z" />
          <path d="M12 10c4 0 6-3 6-6-3 0-6 2-6 6Z" />
        </svg>
      ) : style === 'grid' ? (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
          <rect x="4" y="4" width="7" height="7" rx="1.5" />
          <rect x="13" y="4" width="7" height="7" rx="1.5" opacity="0.7" />
          <rect x="4" y="13" width="7" height="7" rx="1.5" opacity="0.7" />
          <rect x="13" y="13" width="7" height="7" rx="1.5" />
        </svg>
      ) : style === 'crest' ? (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3l7 3v5c0 4.8-3 8.5-7 10-4-1.5-7-5.2-7-10V6l7-3Z" />
          <path d="M9.5 12h5" />
        </svg>
      ) : (
        <span className="font-display text-sm font-bold leading-none">{initial}</span>
      )}
    </span>
  );
}

export function SocialPlatformIcon({ platform }: { platform: SocialPlatform }) {
  switch (platform) {
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
          <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.3-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.5V21h3Z" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
          <path d="M18.3 3H21l-6.4 7.3L22 21h-5.8l-4.5-6-5.2 6H3.8l6.8-7.8L3.5 3h6l4.1 5.4L18.3 3Zm-1 16.2h1.5L8.4 4.7H6.8l10.5 14.5Z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
          <path d="M6.5 8.5A1.75 1.75 0 1 1 6.5 5a1.75 1.75 0 0 1 0 3.5ZM5 19.5h3V10H5v9.5Zm5.5 0h3v-5c0-1.3.7-2.2 1.9-2.2 1.1 0 1.6.8 1.6 2.2v5h3v-5.7c0-2.8-1.5-4.3-3.6-4.3-1.6 0-2.4.9-2.9 1.6V10h-3v9.5Z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
          <path d="M21.2 7.2a2.6 2.6 0 0 0-1.8-1.8C17.8 5 12 5 12 5s-5.8 0-7.4.4a2.6 2.6 0 0 0-1.8 1.8A27 27 0 0 0 2.4 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8c1.6.4 7.4.4 7.4.4s5.8 0 7.4-.4a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15V9l5.2 3-5.2 3Z" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
          <path d="M16.8 3c.3 2 1.5 3.6 3.5 4.2v2.9c-1.3 0-2.5-.4-3.5-1.1v5.8a5.4 5.4 0 1 1-4.7-5.4v2.9a2.5 2.5 0 1 0 1.8 2.4V3h2.9Z" />
        </svg>
      );
    case 'website':
    default:
      return <Globe className="w-4 h-4" aria-hidden="true" />;
  }
}

export function resolvePageNavLinks(page: PageDocument): PageHeaderLink[] {
  const configured = page.branding?.navLinks;
  if (configured && configured.length > 0) {
    return configured.slice(0, 5);
  }
  const derived: PageHeaderLink[] = [];
  for (const block of page.blocks) {
    if (derived.length >= 5) break;
    if (block.type === 'text') {
      derived.push({ label: 'Overview', target: `#${block.id}` });
    } else if (block.type === 'productCards') {
      derived.push({ label: 'Shop', target: `#${block.id}` });
    } else if (block.type === 'tabbedShowcase') {
      derived.push({ label: 'Directory', target: `#${block.id}` });
    } else if (block.type === 'pricingTiers') {
      derived.push({ label: 'Packages', target: `#${block.id}` });
    } else if (block.type === 'timelineSteps') {
      derived.push({ label: 'Process', target: `#${block.id}` });
    } else if (block.type === 'cardsSlider') {
      derived.push({ label: 'Offerings', target: `#${block.id}` });
    } else if (block.type === 'promoBanner') {
      derived.push({ label: 'Offers', target: `#${block.id}` });
    } else if (block.type === 'masonryGallery' || block.type === 'gallery' || block.type === 'imageSlider') {
      derived.push({ label: 'Gallery', target: `#${block.id}` });
    } else if (block.type === 'googleTestimonials') {
      derived.push({ label: 'Reviews', target: `#${block.id}` });
    } else if (block.type === 'faqAccordion') {
      derived.push({ label: 'FAQ', target: `#${block.id}` });
    }
  }
  const ctaBlock = page.blocks.find((b) => b.type === 'cta');
  if (derived.length < 5) {
    derived.push({
      label: 'Contact',
      target: ctaBlock ? `#${ctaBlock.id.includes('cta') ? ctaBlock.id : `${page.slug}-cta`}` : `#${page.slug}-cta`,
    });
  }
  return derived.slice(0, 5);
}

function resolveDefaultSocialLinks(page: PageDocument): SocialLinkItem[] {
  const configured = page.branding?.socialLinks;
  if (configured && configured.length > 0) {
    return configured.filter((s) => Boolean(sanitizeMediaUrl(s.url)));
  }
  return [
    { platform: 'instagram', url: `https://instagram.com/${page.slug}`, label: 'Instagram' },
    { platform: 'facebook', url: `https://facebook.com/${page.slug}`, label: 'Facebook' },
    { platform: 'linkedin', url: `https://linkedin.com/company/${page.slug}`, label: 'LinkedIn' },
    { platform: 'youtube', url: `https://youtube.com/@${page.slug}`, label: 'YouTube' },
  ];
}

function resolveFooterColumns(page: PageDocument, navLinks: PageHeaderLink[]): PageFooterColumn[] {
  const configured = page.branding?.footerColumns;
  if (configured && configured.length > 0) {
    return configured.slice(0, 2);
  }
  const ctaId = `#${page.slug}-cta`;
  return [
    {
      heading: 'Explore',
      links: navLinks.slice(0, 4).map((l) => ({ label: l.label, href: l.target })),
    },
    {
      heading: 'Guest Services',
      links: [
        { label: 'Direct Inquiry', href: ctaId },
        { label: 'Private Bookings', href: ctaId },
        { label: 'Hours & Directions', href: '#page-footer' },
      ],
    },
  ];
}

export function ClientPageHeader({
  page,
  sticky = false,
}: {
  page: PageDocument;
  sticky?: boolean;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const tokens = PALETTE_MAP[page.theme.palette] || PALETTE_MAP['stone-cobalt'];
  const branding: PageBrandingConfig = page.branding || {};
  const navLinks = resolvePageNavLinks(page);
  const ctaLabel = branding.headerCtaLabel?.trim() || 'Inquire';
  const ctaTarget =
    branding.headerCtaTarget?.trim()?.startsWith('#')
      ? branding.headerCtaTarget.trim()
      : `#${page.slug}-cta`;
  const headingFontClass =
    page.theme.displayFont === 'serif' ? 'font-serif' : 'font-display';

  return (
    <header
      className={`${sticky ? 'sticky top-0 z-30' : ''} border-b ${tokens.border} ${tokens.surfaceBg} ${tokens.textPrimary}`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Logo + Single-Line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity"
        >
          <BrandLogoMark
            name={page.name}
            palette={page.theme.palette}
            logoUrl={branding.logoUrl}
            style={branding.logoMarkStyle || 'arch'}
          />
          <span className={`${headingFontClass} text-lg font-semibold tracking-tight`}>
            {page.name}
          </span>
        </a>

        {/* Zone 2: 4–5 Clean Single-Line Anchor Navigation Links */}
        <nav aria-label={`${page.name} sections`} className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <a
              key={`${link.label}-${link.target}`}
              href={link.target}
              className={`text-sm font-medium whitespace-nowrap shrink-0 hover:underline underline-offset-4 transition-colors ${tokens.textSecondary}`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={ctaTarget}
            className={`hidden sm:inline-flex items-center px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${tokens.accentBg} ${tokens.accentText} ${tokens.accentHover}`}
          >
            {ctaLabel}
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close page navigation' : 'Open page navigation'}
            className={`md:hidden p-2 rounded-lg border ${tokens.border}`}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className={`md:hidden border-t ${tokens.border} ${tokens.surfaceBg} px-4 py-3 space-y-1.5`}>
          {navLinks.map((link) => (
            <a
              key={`mob-${link.label}-${link.target}`}
              href={link.target}
              onClick={() => setMobileOpen(false)}
              className={`block px-3 py-2 rounded-lg text-sm font-medium ${tokens.textSecondary} hover:underline`}
            >
              {link.label}
            </a>
          ))}
          <a
            href={ctaTarget}
            onClick={() => setMobileOpen(false)}
            className={`block text-center mt-2 px-4 py-2.5 rounded-lg text-xs font-semibold ${tokens.accentBg} ${tokens.accentText}`}
          >
            {ctaLabel}
          </a>
        </div>
      )}
    </header>
  );
}

export function ClientPageFooter({
  page,
  resolvedDomain,
}: {
  page: PageDocument;
  resolvedDomain?: string;
}) {
  const tokens = PALETTE_MAP[page.theme.palette] || PALETTE_MAP['stone-cobalt'];
  const branding: PageBrandingConfig = page.branding || {};
  const navLinks = resolvePageNavLinks(page);
  const socialLinks = resolveDefaultSocialLinks(page);
  const footerColumns = resolveFooterColumns(page, navLinks);
  const headingFontClass =
    page.theme.displayFont === 'serif' ? 'font-serif' : 'font-display';

  const footerTagline = branding.footerTagline?.trim() || page.tagline;
  const address = branding.footerAddress?.trim() || 'By Appointment & Daily Walk-In Hours';
  const hours = branding.footerHours?.trim() || 'Mon – Sun · 8:00 AM – 8:00 PM';
  const phone = branding.footerPhone?.trim() || '(206) 555-0190';
  const email =
    branding.footerEmail?.trim() || page.contactEmail?.trim() || `hello@${page.slug}.example.com`;

  return (
    <footer
      id="page-footer"
      className={`border-t ${tokens.border} ${tokens.surfaceBg} ${tokens.textPrimary}`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Column 1: Brand Lockup, Description & Social Link Icons */}
          <div className="lg:col-span-4 space-y-4">
            <div className="inline-flex items-center gap-2.5">
              <BrandLogoMark
                name={page.name}
                palette={page.theme.palette}
                logoUrl={branding.logoUrl}
                style={branding.logoMarkStyle || 'arch'}
                size="md"
              />
              <span className={`${headingFontClass} text-lg font-semibold tracking-tight`}>
                {page.name}
              </span>
            </div>

            <p className={`text-sm leading-relaxed max-w-sm ${tokens.textSecondary}`}>
              {footerTagline}
            </p>

            {socialLinks.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1" aria-label="Social media links">
                {socialLinks.map((social, idx) => {
                  const safeHref = sanitizeMediaUrl(social.url);
                  if (!safeHref) return null;
                  const label =
                    social.label ||
                    social.platform.charAt(0).toUpperCase() + social.platform.slice(1);
                  return (
                    <a
                      key={`${social.platform}-${idx}`}
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${page.name} on ${label}`}
                      title={label}
                      className={`w-10 h-10 rounded-lg border ${tokens.border} ${tokens.subtleBg} inline-flex items-center justify-center ${tokens.textSecondary} hover:opacity-80 transition-opacity`}
                    >
                      <SocialPlatformIcon platform={social.platform} />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Columns 2 & 3: Navigation & Services Columns */}
          {footerColumns.map((col, idx) => (
            <div
              key={`${col.heading}-${idx}`}
              className={idx === 0 ? 'lg:col-span-2 space-y-3' : 'lg:col-span-3 space-y-3'}
            >
              <h3 className={`text-xs font-semibold tracking-wide ${tokens.textPrimary}`}>
                {col.heading}
              </h3>
              <ul className="space-y-2 text-sm">
                {col.links.map((link) => {
                  const isExternal = link.href.startsWith('http');
                  const safeHref = isExternal
                    ? sanitizeMediaUrl(link.href)
                    : link.href.startsWith('#')
                    ? link.href
                    : `#${page.slug}-cta`;
                  if (!safeHref) return null;
                  return (
                    <li key={`${link.label}-${safeHref}`}>
                      <a
                        href={safeHref}
                        target={isExternal ? '_blank' : undefined}
                        rel={isExternal ? 'noopener noreferrer' : undefined}
                        className={`${tokens.textSecondary} hover:underline underline-offset-4 transition-colors`}
                      >
                        {link.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {/* Column 4: Location, Hours & Direct Contact */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className={`text-xs font-semibold tracking-wide ${tokens.textPrimary}`}>
              Location &amp; Contact
            </h3>
            <div className={`space-y-2.5 text-sm ${tokens.textSecondary}`}>
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 opacity-70" aria-hidden="true" />
                <span>{address}</span>
              </p>
              <p className="flex items-start gap-2.5 tabular-nums">
                <Clock className="w-4 h-4 shrink-0 mt-0.5 opacity-70" aria-hidden="true" />
                <span>{hours}</span>
              </p>
              <p className="flex items-center gap-2.5 tabular-nums">
                <Phone className="w-4 h-4 shrink-0 opacity-70" aria-hidden="true" />
                <span>{phone}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 shrink-0 opacity-70" aria-hidden="true" />
                <a href={`mailto:${email}`} className="hover:underline truncate">
                  {email}
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div
          className={`pt-6 border-t ${tokens.border} flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs ${tokens.textMuted}`}
        >
          <p>
            © {new Date().getFullYear()} {page.name}. All rights reserved.
          </p>
          <p className="tabular-nums">
            {resolvedDomain || `${page.industry.charAt(0).toUpperCase() + page.industry.slice(1)} · Direct Reservations`}
          </p>
        </div>
      </div>
    </footer>
  );
}
