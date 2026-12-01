import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { PageDocument } from '../types/page';
import { PALETTE_MAP } from '../lib/theme';

interface TopNavProps {
  pages: PageDocument[];
  activeSlug: string;
  isSubscribeActive?: boolean;
  onSelectPage: (slug: string) => void;
  onOpenSubscribe: () => void;
  onOpenAdmin: () => void;
  onGoOverview: () => void;
}

const FEATURED_NAV_SLUGS = ['clinic', 'restaurant', 'spa'];

export function TopNav({
  pages,
  activeSlug,
  isSubscribeActive = false,
  onSelectPage,
  onOpenSubscribe,
  onOpenAdmin,
  onGoOverview,
}: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const activePage = pages.find((p) => p.slug === activeSlug);
  const tokens = activePage
    ? PALETTE_MAP[activePage.theme.palette] || PALETTE_MAP['stone-cobalt']
    : PALETTE_MAP['stone-cobalt'];

  const publishedPages = pages.filter((p) => p.published);
  const featuredNavPages = FEATURED_NAV_SLUGS.map((slug) =>
    publishedPages.find((p) => p.slug === slug)
  ).filter((p): p is PageDocument => Boolean(p));

  const fallbackNavPages =
    featuredNavPages.length > 0 ? featuredNavPages : publishedPages.slice(0, 3);

  return (
    <header
      className={`sticky top-0 z-40 border-b ${tokens.border} ${tokens.surfaceBg} ${tokens.textPrimary} transition-colors duration-200`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Single clean wordmark */}
        <button
          type="button"
          onClick={onGoOverview}
          className="font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity"
        >
          Fieldcraft
        </button>

        {/* Zone 2: Concise single-line navigation links (max 5 items) */}
        <nav aria-label="Industry Pages" className="hidden md:flex items-center gap-6">
          <button
            type="button"
            onClick={onGoOverview}
            className={`text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
              !activeSlug && !isSubscribeActive
                ? `border-current ${tokens.textPrimary}`
                : `border-transparent ${tokens.textSecondary} hover:${tokens.textPrimary}`
            }`}
          >
            All Pages
          </button>
          {fallbackNavPages.map((p) => {
            const isActive = p.slug === activeSlug;
            const shortLabel =
              p.industry === 'custom'
                ? p.name
                : p.industry.charAt(0).toUpperCase() + p.industry.slice(1);
            return (
              <button
                key={p.slug}
                type="button"
                onClick={() => onSelectPage(p.slug)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                  isActive
                    ? `border-current ${tokens.textPrimary}`
                    : `border-transparent ${tokens.textSecondary} hover:${tokens.textPrimary}`
                }`}
              >
                {shortLabel}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenSubscribe}
            className={`text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
              isSubscribeActive
                ? `border-current ${tokens.textPrimary}`
                : `border-transparent ${tokens.textSecondary} hover:${tokens.textPrimary}`
            }`}
          >
            Subscribe
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAdmin}
            className={`hidden sm:inline-flex items-center px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${tokens.accentBg} ${tokens.accentText} ${tokens.accentHover}`}
          >
            Admin Studio
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`md:hidden p-2 rounded-lg border ${tokens.border}`}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className={`md:hidden border-t ${tokens.border} ${tokens.surfaceBg} px-4 py-3 space-y-2 max-h-[75vh] overflow-y-auto`}>
          <button
            type="button"
            onClick={() => {
              onGoOverview();
              setMobileOpen(false);
            }}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold ${
              !activeSlug ? tokens.subtleBg : ''
            }`}
          >
            All Industry Pages ({publishedPages.length})
          </button>
          <div className="flex flex-col gap-1">
            {publishedPages.map((p) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => {
                  onSelectPage(p.slug);
                  setMobileOpen(false);
                }}
                className={`text-left px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-between ${
                  p.slug === activeSlug ? tokens.subtleBg : ''
                }`}
              >
                <span>{p.name}</span>
                <span className={`text-xs ${tokens.textMuted}`}>
                  {p.industry.charAt(0).toUpperCase() + p.industry.slice(1)}
                </span>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenSubscribe();
              }}
              className={`w-full px-4 py-2.5 rounded-lg text-sm font-semibold border ${tokens.border}`}
            >
              Subscribe (GCash)
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAdmin();
              }}
              className={`w-full px-4 py-2.5 rounded-lg text-sm font-semibold ${tokens.accentBg} ${tokens.accentText}`}
            >
              Open Admin Studio
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
