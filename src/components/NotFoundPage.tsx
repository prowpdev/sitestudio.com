import { ArrowLeft, Globe } from 'lucide-react';
import type { PaletteId } from '../types/page';
import { PALETTE_MAP } from '../lib/theme';

interface NotFoundPageProps {
  hostname?: string;
  reason?: 'unknown_domain' | 'unpublished' | 'not_found';
  brandName?: string;
  palette?: PaletteId;
  onGoHome?: () => void;
}

export function NotFoundPage({
  hostname,
  reason = 'not_found',
  brandName,
  palette = 'stone-cobalt',
  onGoHome,
}: NotFoundPageProps) {
  const tokens = PALETTE_MAP[palette] || PALETTE_MAP['stone-cobalt'];

  const title =
    reason === 'unknown_domain'
      ? 'Domain Not Configured'
      : reason === 'unpublished'
      ? 'Page Currently Unavailable'
      : 'Page Not Found';

  const description =
    reason === 'unknown_domain'
      ? `No landing page is currently mapped to ${hostname || 'this domain'}. Check the domain registration in Admin Studio or verify your DNS & cPanel document root configuration.`
      : reason === 'unpublished'
      ? `The landing page associated with ${hostname || 'this route'} is currently unpublished and hidden from public access.`
      : 'The requested page could not be found. It may have been moved or unpublished.';

  return (
    <div className={`min-h-screen ${tokens.pageBg} ${tokens.textPrimary} flex items-center justify-center p-6`}>
      <div className={`max-w-lg w-full rounded-xl border ${tokens.border} ${tokens.surfaceBg} p-8 sm:p-10 space-y-6`}>
        <div className="flex items-center justify-between">
          <span className={`font-mono text-xs font-medium tracking-wider uppercase ${tokens.textMuted}`}>
            HTTP 404
          </span>
          <Globe className={`w-4 h-4 ${tokens.textMuted}`} />
        </div>

        <div className="space-y-2.5">
          {brandName && (
            <p className={`text-xs font-medium ${tokens.accentLink}`}>{brandName}</p>
          )}
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            {title}
          </h1>
          <p className={`text-sm leading-relaxed ${tokens.textSecondary}`}>
            {description}
          </p>
        </div>

        {hostname && (
          <div className={`rounded-lg border ${tokens.border} ${tokens.subtleBg} px-4 py-3 text-xs font-mono ${tokens.textSecondary}`}>
            Host: {hostname}
          </div>
        )}

        <div className="pt-2 flex flex-wrap items-center gap-3">
          {onGoHome ? (
            <button
              type="button"
              onClick={onGoHome}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${tokens.accentBg} ${tokens.accentText} ${tokens.accentHover}`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return Home</span>
            </button>
          ) : (
            <a
              href="/"
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${tokens.accentBg} ${tokens.accentText} ${tokens.accentHover}`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Go to Homepage</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
