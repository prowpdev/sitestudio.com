import { useEffect, useState } from 'react';
import type { PageDocument } from '../types/page';
import { PALETTE_MAP } from '../lib/theme';
import { loadPageByDomain, resolveBestOgImage } from '../lib/domainResolver';
import { BlockRenderer } from './BlockRenderer';
import { NotFoundPage } from './NotFoundPage';

interface DynamicPageRendererProps {
  page?: PageDocument | null;
  slug?: string;
  pages?: PageDocument[];
  hostname?: string;
  resolvedDomain?: string;
  standaloneMode?: boolean;
  allowUnpublished?: boolean;
  onGoHome?: () => void;
}

export function applyPageSeoMetadata(
  page: PageDocument | null,
  customDomain?: string
) {
  const setMeta = (
    selector: string,
    attr: 'name' | 'property',
    key: string,
    value: string
  ) => {
    let el = document.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.content = value;
  };

  const setLink = (rel: string, href: string, type?: string) => {
    let el = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
    if (!href) {
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = document.createElement('link');
      el.rel = rel;
      document.head.appendChild(el);
    }
    if (type) el.type = type;
    el.href = href;
  };

  if (!page) {
    document.title = 'Page Not Found — 404';
    setMeta('meta[name="robots"]', 'name', 'robots', 'noindex, nofollow');
    return;
  }

  const pageTitle = page.seo.title || page.name;
  const pageDesc = page.seo.description || page.tagline || page.name;
  const ogTitle = page.seo.ogTitle || pageTitle;
  const ogDesc = page.seo.ogDescription || pageDesc;
  const rawOgImage = resolveBestOgImage(page);
  const canonicalUrl = customDomain
    ? `https://${customDomain}/`
    : `${window.location.origin}/p/${page.seo.canonicalSlug || page.slug}`;

  const absoluteOgImage = rawOgImage
    ? rawOgImage.startsWith('http://') || rawOgImage.startsWith('https://')
      ? rawOgImage
      : customDomain
      ? `https://${customDomain}/${rawOgImage.replace(/^\.?\//, '')}`
      : `${window.location.origin}/${rawOgImage.replace(/^\.?\//, '')}`
    : '';

  document.title = pageTitle;
  setMeta('meta[name="description"]', 'name', 'description', pageDesc);
  setMeta('meta[name="keywords"]', 'name', 'keywords', page.seo.keywords || page.industry);
  setMeta('meta[property="og:title"]', 'property', 'og:title', ogTitle);
  setMeta('meta[property="og:description"]', 'property', 'og:description', ogDesc);
  setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  if (absoluteOgImage) {
    setMeta('meta[property="og:image"]', 'property', 'og:image', absoluteOgImage);
  }
  setMeta(
    'meta[name="robots"]',
    'name',
    'robots',
    page.seo.noIndex ? 'noindex, nofollow' : 'index, follow'
  );
  setLink('canonical', canonicalUrl);
  if (page.seo.faviconUrl?.trim()) {
    setLink('icon', page.seo.faviconUrl.trim());
  }
}

export function DynamicPageRenderer({
  page: initialPage,
  slug,
  pages,
  hostname,
  resolvedDomain,
  standaloneMode = false,
  allowUnpublished = false,
  onGoHome,
}: DynamicPageRendererProps) {
  const [loadedPage, setLoadedPage] = useState<PageDocument | null>(initialPage ?? null);
  const [loading, setLoading] = useState<boolean>(!initialPage && Boolean(hostname || slug));
  const [notFoundReason, setNotFoundReason] = useState<
    'unknown_domain' | 'unpublished' | 'not_found' | null
  >(null);

  useEffect(() => {
    if (initialPage) {
      setLoadedPage(initialPage);
      setLoading(false);
      setNotFoundReason(
        !initialPage.published && !allowUnpublished ? 'unpublished' : null
      );
      return;
    }

    if (slug && pages) {
      const match = pages.find((p) => p.slug === slug);
      if (match) {
        setLoadedPage(match);
        setLoading(false);
        setNotFoundReason(!match.published && !allowUnpublished ? 'unpublished' : null);
        return;
      }
    }

    let active = true;
    setLoading(true);
    setNotFoundReason(null);

    if (hostname) {
      loadPageByDomain(hostname)
        .then((res) => {
          if (!active) return;
          if (res.status === 'resolved' && res.page) {
            setLoadedPage(res.page);
            setNotFoundReason(null);
          } else if (res.status === 'unpublished') {
            setLoadedPage(null);
            setNotFoundReason('unpublished');
          } else {
            setLoadedPage(null);
            setNotFoundReason('unknown_domain');
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } else if (slug) {
      fetch(`/api/pages/${encodeURIComponent(slug)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data: PageDocument | null) => {
          if (!active) return;
          if (!data) {
            setLoadedPage(null);
            setNotFoundReason('not_found');
          } else if (!data.published && !allowUnpublished) {
            setLoadedPage(null);
            setNotFoundReason('unpublished');
          } else {
            setLoadedPage(data);
            setNotFoundReason(null);
          }
        })
        .catch(() => {
          if (active) setNotFoundReason('not_found');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } else {
      setLoading(false);
      setNotFoundReason('not_found');
    }

    return () => {
      active = false;
    };
  }, [initialPage, slug, pages, hostname, allowUnpublished]);

  useEffect(() => {
    if (notFoundReason) {
      applyPageSeoMetadata(null);
    } else if (loadedPage) {
      applyPageSeoMetadata(loadedPage, resolvedDomain || hostname);
    }
  }, [loadedPage, notFoundReason, resolvedDomain, hostname]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-16 space-y-6">
        <div className="h-12 w-2/3 bg-slate-200 rounded-lg animate-pulse" />
        <div className="h-72 bg-slate-200 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (notFoundReason || !loadedPage) {
    return (
      <NotFoundPage
        hostname={resolvedDomain || hostname}
        reason={notFoundReason || 'not_found'}
        onGoHome={onGoHome}
      />
    );
  }

  const tokens = PALETTE_MAP[loadedPage.theme.palette] || PALETTE_MAP['stone-cobalt'];

  if (standaloneMode) {
    return (
      <div className="min-h-screen flex flex-col">
        <main className="flex-1">
          <BlockRenderer page={loadedPage} standaloneMode />
        </main>
        <footer
          className={`border-t ${tokens.border} ${tokens.surfaceBg} ${tokens.textSecondary}`}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <p className={tokens.textMuted}>
              © {new Date().getFullYear()} {loadedPage.name}. All rights reserved.
            </p>
            <span className={tokens.textMuted}>
              {resolvedDomain || loadedPage.tagline}
            </span>
          </div>
        </footer>
      </div>
    );
  }

  return <BlockRenderer page={loadedPage} />;
}
