import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { PageDocument } from './types/page';
import { DynamicPageRenderer } from './components/DynamicPageRenderer';
import { NotFoundPage } from './components/NotFoundPage';
import './index.css';

function readEmbeddedPageConfig(): PageDocument | null {
  try {
    const el = document.getElementById('client-page-config');
    if (el?.textContent) {
      return JSON.parse(el.textContent) as PageDocument;
    }
  } catch {
    // fallback to ./page.config.json below
  }
  return null;
}

function StandaloneClientApp() {
  const [page, setPage] = useState<PageDocument | null>(() => readEmbeddedPageConfig());
  const [loading, setLoading] = useState<boolean>(() => !readEmbeddedPageConfig());

  useEffect(() => {
    if (page) return;
    let active = true;
    fetch('./page.config.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PageDocument | null) => {
        if (active && data) {
          setPage(data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-16 space-y-6">
        <div className="h-12 w-2/3 bg-slate-200 rounded-lg animate-pulse" />
        <div className="h-72 bg-slate-200 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!page || !page.published) {
    return (
      <NotFoundPage
        hostname={typeof window !== 'undefined' ? window.location.hostname : undefined}
        reason="unpublished"
      />
    );
  }

  return (
    <DynamicPageRenderer
      page={page}
      resolvedDomain={typeof window !== 'undefined' ? window.location.hostname : undefined}
      standaloneMode
    />
  );
}

createRoot(document.getElementById('root')!).render(<StandaloneClientApp />);
