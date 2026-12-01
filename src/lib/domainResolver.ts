import type { DomainResolutionResult, PageDocument } from '../types/page';

export function normalizeHostname(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';
  let host = raw.trim().toLowerCase();
  // Strip protocol if pasted
  host = host.replace(/^https?:\/\//, '');
  // Strip path, query, or hash
  host = host.split('/')[0].split('?')[0].split('#')[0];
  // Strip IPv6 brackets or port suffix
  if (host.startsWith('[')) {
    const endBracket = host.indexOf(']');
    if (endBracket !== -1) {
      host = host.slice(1, endBracket);
    }
  } else {
    host = host.split(':')[0];
  }
  // Normalize leading www.
  if (host.startsWith('www.')) {
    host = host.slice(4);
  }
  return host.replace(/\.+$/, '');
}

export function isValidDomainName(raw: string): boolean {
  const normalized = normalizeHostname(raw);
  if (!normalized || normalized.length > 253) return false;
  // Allow standard FQDN and *.local / *.localhost domains for testing
  return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(
    normalized
  );
}

export function getRequestedDomainOverride(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const override = params.get('domain') || params.get('host');
  if (!override) return null;
  const normalized = normalizeHostname(override);
  return normalized || null;
}

export function isLocalOrBuilderHost(hostname: string): boolean {
  const normalized = normalizeHostname(hostname);
  if (!normalized) return true;
  if (
    normalized === 'localhost' ||
    normalized === '127.0.0.1' ||
    normalized === '::1' ||
    normalized.endsWith('.run.app') ||
    normalized.endsWith('.aistudio.google.com')
  ) {
    return true;
  }
  return false;
}

export async function loadPageByDomain(
  hostnameInput?: string
): Promise<DomainResolutionResult> {
  const override = getRequestedDomainOverride();
  const targetHost = normalizeHostname(
    override ||
      hostnameInput ||
      (typeof window !== 'undefined' ? window.location.hostname : '')
  );

  const query = override
    ? `?host=${encodeURIComponent(targetHost)}&override=1`
    : hostnameInput
    ? `?host=${encodeURIComponent(targetHost)}`
    : '';

  try {
    const res = await fetch(`/api/resolve-domain${query}`, {
      headers: { Accept: 'application/json' },
    });
    const data = (await res.json().catch(() => null)) as DomainResolutionResult | null;
    if (data && data.status) {
      return data;
    }
    if (res.status === 404) {
      return {
        status: 'unknown_domain',
        hostname: targetHost,
        message: 'No published landing page is configured for this domain.',
      };
    }
  } catch {
    // If API is unreachable on builder host, stay in builder mode cleanly
  }

  return {
    status: isLocalOrBuilderHost(targetHost) && !override ? 'builder' : 'unknown_domain',
    hostname: targetHost,
  };
}

export function resolveBestOgImage(page: PageDocument): string {
  if (page.seo.ogImage?.trim()) {
    return page.seo.ogImage.trim();
  }
  for (const block of page.blocks) {
    if (block.type === 'heroSlider' && block.slides[0]?.imageUrl) {
      return block.slides[0].imageUrl;
    }
    if (block.type === 'heading' && block.imageUrl) {
      return block.imageUrl;
    }
    if (block.type === 'image' && block.url) {
      return block.url;
    }
    if (block.type === 'imageSlider' && block.slides[0]?.url) {
      return block.slides[0].url;
    }
    if (block.type === 'gallery' && block.items[0]?.url) {
      return block.items[0].url;
    }
    if (block.type === 'masonryGallery' && block.items[0]?.url) {
      return block.items[0].url;
    }
    if (block.type === 'cardsSlider' && block.cards[0]?.imageUrl) {
      return block.cards[0].imageUrl;
    }
  }
  return '';
}
