import { useCallback, useEffect, useState } from 'react';
import type { DomainResolutionResult, PageDocument } from './types/page';
import { DEFAULT_INDUSTRY_PAGES } from './data/defaultPages';
import { PALETTE_MAP } from './lib/theme';
import {
  getRequestedDomainOverride,
  isLocalOrBuilderHost,
  loadPageByDomain,
  normalizeHostname,
} from './lib/domainResolver';
import { TopNav } from './components/TopNav';
import { DynamicPageRenderer } from './components/DynamicPageRenderer';
import { NotFoundPage } from './components/NotFoundPage';
import { OverviewHub } from './components/OverviewHub';
import { AdminAuthGate } from './components/AdminAuthGate';
import { AdminDashboard } from './components/AdminDashboard';
import { SubscribePage } from './components/SubscribePage';

type RouteState =
  | { view: 'overview' }
  | { view: 'page'; slug: string }
  | { view: 'subscribe'; planId?: string; pageSlug?: string }
  | { view: 'admin' }
  | { view: 'not-found' };

function parseRouteFromPath(pathname: string, search = ''): RouteState {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') {
    return { view: 'overview' };
  }
  if (clean === '/admin') {
    return { view: 'admin' };
  }
  if (clean === '/subscribe') {
    const params = new URLSearchParams(search);
    const planId = params.get('plan')?.trim() || undefined;
    const pageSlug = params.get('page')?.trim() || undefined;
    return { view: 'subscribe', planId, pageSlug };
  }
  if (clean.startsWith('/p/')) {
    const slug = clean.slice(3).toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (slug) return { view: 'page', slug };
  }
  return { view: 'not-found' };
}

function updateHubSeo() {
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

  document.title = 'Fieldcraft Studio — Multi-Domain Industry Pages & CMS';
  setMeta(
    'meta[name="description"]',
    'name',
    'description',
    'Responsive multi-domain industry landing pages for clinics, restaurants, hotels, resorts, spas, and catering services.'
  );
  setMeta('meta[property="og:title"]', 'property', 'og:title', 'Fieldcraft Studio');
  setMeta(
    'meta[property="og:description"]',
    'property',
    'og:description',
    'Responsive industry landing pages with modular block editing, custom domains, and standalone cPanel deployment exports.'
  );
  setMeta('meta[name="robots"]', 'name', 'robots', 'index, follow');
}

export default function App() {
  const initialHostname =
    typeof window !== 'undefined' ? normalizeHostname(window.location.hostname) : '';
  const initialOverride =
    typeof window !== 'undefined' ? getRequestedDomainOverride() : null;
  const needsRemoteDomainCheck = Boolean(
    initialOverride || !isLocalOrBuilderHost(initialHostname)
  );

  const [domainResolution, setDomainResolution] = useState<DomainResolutionResult | null>(
    () =>
      needsRemoteDomainCheck
        ? null
        : { status: 'builder', hostname: initialHostname }
  );
  const [resolvingDomain, setResolvingDomain] = useState<boolean>(needsRemoteDomainCheck);

  const [pages, setPages] = useState<PageDocument[]>(DEFAULT_INDUSTRY_PAGES);
  const [loading, setLoading] = useState(true);
  const [route, setRoute] = useState<RouteState>(() =>
    parseRouteFromPath(window.location.pathname, window.location.search)
  );
  const [adminToken, setAdminToken] = useState<string | null>(null);

  useEffect(() => {
    if (!needsRemoteDomainCheck) return;
    let active = true;
    loadPageByDomain(initialOverride || initialHostname)
      .then((res) => {
        if (active) setDomainResolution(res);
      })
      .finally(() => {
        if (active) setResolvingDomain(false);
      });
    return () => {
      active = false;
    };
  }, [needsRemoteDomainCheck, initialOverride, initialHostname]);

  useEffect(() => {
    if (domainResolution && domainResolution.status !== 'builder') {
      setLoading(false);
      return;
    }
    let active = true;
    fetch('/api/pages')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setPages(data);
        }
      })
      .catch(() => {
        // Fallback to built-in default pages if API is temporarily unavailable
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [domainResolution]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRouteFromPath(window.location.pathname, window.location.search));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string, nextRoute: RouteState) => {
    if (`${window.location.pathname}${window.location.search}` !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const activePage =
    route.view === 'page' ? pages.find((p) => p.slug === route.slug) || null : null;

  useEffect(() => {
    if (domainResolution?.status === 'builder' && route.view === 'overview') {
      updateHubSeo();
    } else if (domainResolution?.status === 'builder' && route.view === 'subscribe') {
      document.title = 'Subscribe with GCash — Fieldcraft Studio';
    }
  }, [domainResolution?.status, route.view]);

  // Track real page visits on public industry pages (both custom domain & builder showcase)
  useEffect(() => {
    const trackedSlug =
      domainResolution?.status === 'resolved'
        ? domainResolution.page?.slug
        : route.view === 'page' && activePage?.published
        ? activePage.slug
        : null;
    if (!trackedSlug) return;
    const device = window.innerWidth < 768 ? 'mobile' : 'desktop';
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug: trackedSlug, device }),
    }).catch(() => {});
  }, [domainResolution, route.view, activePage?.slug, activePage?.published]);

  // Resolving custom domain
  if (resolvingDomain) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-16 space-y-6">
        <div className="h-12 w-2/3 bg-slate-200 rounded-lg animate-pulse" />
        <div className="h-72 bg-slate-200 rounded-xl animate-pulse" />
      </div>
    );
  }

  // Custom client domain resolved -> standalone landing page only (no builder chrome)
  if (domainResolution?.status === 'resolved' && domainResolution.page) {
    return (
      <DynamicPageRenderer
        page={domainResolution.page}
        resolvedDomain={domainResolution.hostname}
        standaloneMode
      />
    );
  }

  // Unknown domain or unpublished domain page -> proper 404 screen
  if (
    domainResolution?.status === 'unknown_domain' ||
    domainResolution?.status === 'unpublished'
  ) {
    return (
      <NotFoundPage
        hostname={domainResolution.hostname}
        reason={domainResolution.status}
      />
    );
  }

  // Admin Studio route
  if (route.view === 'admin') {
    if (!adminToken) {
      return (
        <AdminAuthGate
          onAuthenticated={(token) => setAdminToken(token)}
          onBack={() => navigate('/', { view: 'overview' })}
        />
      );
    }
    return (
      <AdminDashboard
        pages={pages}
        authToken={adminToken}
        onPagesUpdated={(next) => setPages(next)}
        onViewPage={(slug) => navigate(`/p/${slug}`, { view: 'page', slug })}
        onOpenSubscribePage={() => navigate('/subscribe', { view: 'subscribe' })}
        onExitAdmin={() => navigate('/', { view: 'overview' })}
        onLogout={() => {
          setAdminToken(null);
          navigate('/', { view: 'overview' });
        }}
      />
    );
  }

  const footerTokens = activePage
    ? PALETTE_MAP[activePage.theme.palette] || PALETTE_MAP['stone-cobalt']
    : PALETTE_MAP['stone-cobalt'];

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav
        pages={pages}
        activeSlug={route.view === 'page' ? route.slug : ''}
        isSubscribeActive={route.view === 'subscribe'}
        onSelectPage={(slug) => navigate(`/p/${slug}`, { view: 'page', slug })}
        onOpenSubscribe={() => navigate('/subscribe', { view: 'subscribe' })}
        onOpenAdmin={() => navigate('/admin', { view: 'admin' })}
        onGoOverview={() => navigate('/', { view: 'overview' })}
      />

      <main className="flex-1">
        {loading && pages.length === 0 ? (
          <div className="max-w-6xl mx-auto px-6 py-16 space-y-6">
            <div className="h-12 w-2/3 bg-slate-200 rounded-lg animate-pulse" />
            <div className="h-72 bg-slate-200 rounded-xl animate-pulse" />
          </div>
        ) : route.view === 'page' ? (
          <DynamicPageRenderer
            slug={route.slug}
            pages={pages}
            onGoHome={() => navigate('/', { view: 'overview' })}
          />
        ) : route.view === 'subscribe' ? (
          <SubscribePage
            pages={pages}
            initialPlanId={route.planId}
            initialPageSlug={route.pageSlug}
            onBackHome={() => navigate('/', { view: 'overview' })}
          />
        ) : route.view === 'not-found' ? (
          <NotFoundPage
            reason="not_found"
            onGoHome={() => navigate('/', { view: 'overview' })}
          />
        ) : (
          <OverviewHub
            pages={pages}
            onSelectPage={(slug) => navigate(`/p/${slug}`, { view: 'page', slug })}
            onOpenSubscribe={() => navigate('/subscribe', { view: 'subscribe' })}
            onOpenAdmin={() => navigate('/admin', { view: 'admin' })}
          />
        )}
      </main>

      {route.view !== 'page' && (
        <footer className={`border-t ${footerTokens.border} ${footerTokens.surfaceBg} ${footerTokens.textSecondary}`}>
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
            <p className={footerTokens.textMuted}>
              © {new Date().getFullYear()} Fieldcraft Studio. Responsive Multi-Domain Showcase &amp; CMS.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              {pages
                .filter((p) => p.published)
                .map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => navigate(`/p/${p.slug}`, { view: 'page', slug: p.slug })}
                    className="hover:underline"
                  >
                    {p.name}
                  </button>
                ))}
              <button
                type="button"
                onClick={() => navigate('/subscribe', { view: 'subscribe' })}
                className="font-semibold hover:underline"
              >
                Subscribe (GCash)
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin', { view: 'admin' })}
                className="font-semibold hover:underline"
              >
                Admin Studio
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
