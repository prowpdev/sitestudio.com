import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  BarChart3,
  Check,
  CreditCard,
  ExternalLink,
  FileCode2,
  Globe,
  Inbox,
  Layers,
  LayoutList,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
  X,
  Eye,
} from 'lucide-react';
import type {
  AnalyticsSummary,
  ClientDomainRecord,
  IndustryType,
  LogoMarkStyle,
  PageBrandingConfig,
  PageDocument,
  PaletteId,
  SocialPlatform,
} from '../types/page';
import { PALETTE_MAP } from '../lib/theme';
import { AdminBlockEditor } from './AdminBlockEditor';
import { AdminDomainDeployPanel } from './AdminDomainDeployPanel';
import { AdminSubscriptionsPanel } from './AdminSubscriptionsPanel';
import { BlockRenderer } from './BlockRenderer';
import { BrandLogoMark, SocialPlatformIcon } from './PageChrome';

interface AdminDashboardProps {
  pages: PageDocument[];
  authToken: string;
  onPagesUpdated: (pages: PageDocument[]) => void;
  onViewPage: (slug: string) => void;
  onOpenSubscribePage: () => void;
  onExitAdmin: () => void;
  onLogout: () => void;
}

type AdminSection = 'all-pages' | 'pages' | 'domains' | 'subscriptions' | 'analytics' | 'inquiries';
type EditorTab = 'blocks' | 'branding' | 'seo' | 'files' | 'preview';

export function AdminDashboard({
  pages,
  authToken,
  onPagesUpdated,
  onViewPage,
  onOpenSubscribePage,
  onExitAdmin,
  onLogout,
}: AdminDashboardProps) {
  const [section, setSection] = useState<AdminSection>('all-pages');
  const [editorTab, setEditorTab] = useState<EditorTab>('blocks');
  const [selectedSlug, setSelectedSlug] = useState<string>(pages[0]?.slug || 'clinic');
  const [draft, setDraft] = useState<PageDocument | null>(pages[0] ?? null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');
  const [error, setError] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [pageSearch, setPageSearch] = useState('');
  const [pageIndustryFilter, setPageIndustryFilter] = useState<string>('all');
  const [pageStatusFilter, setPageStatusFilter] = useState<'all' | 'published' | 'draft'>('all');

  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [inquiryFilter, setInquiryFilter] = useState<string>('all');
  const [domains, setDomains] = useState<ClientDomainRecord[]>([]);
  const [deployFocusSlug, setDeployFocusSlug] = useState<string>('');

  const [generatedCode, setGeneratedCode] = useState<{
    blocksFile: string;
    blocksContent: string;
    rendererFile: string;
    rendererContent: string;
  } | null>(null);
  const [filesLoading, setFilesLoading] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [newPageName, setNewPageName] = useState('');
  const [newPageSlug, setNewPageSlug] = useState('');
  const [newPageIndustry, setNewPageIndustry] = useState<IndustryType>('clinic');
  const [newTemplateSlug, setNewTemplateSlug] = useState<string>('');
  const [newSeoTitle, setNewSeoTitle] = useState('');
  const [newSeoDesc, setNewSeoDesc] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  const loadDomains = useCallback(async () => {
    try {
      const res = await fetch('/api/domains', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      if (res.ok) {
        setDomains(await res.json());
      }
    } catch {
      // handled cleanly
    }
  }, [authToken, onLogout]);

  const refreshPages = useCallback(async () => {
    const res = await fetch('/api/pages');
    if (res.ok) {
      const next = await res.json();
      if (Array.isArray(next)) {
        onPagesUpdated(next);
      }
    }
  }, [onPagesUpdated]);

  useEffect(() => {
    loadDomains();
  }, [loadDomains]);

  useEffect(() => {
    const found = pages.find((p) => p.slug === selectedSlug) || pages[0];
    if (found && !dirty) {
      setDraft(structuredClone(found));
      setSelectedSlug(found.slug);
    }
  }, [pages, selectedSlug, dirty]);

  function selectPage(slug: string) {
    const found = pages.find((p) => p.slug === slug);
    if (!found) return;
    setSelectedSlug(slug);
    setDraft(structuredClone(found));
    setDirty(false);
    setSaveNotice('');
    setError('');
    setGeneratedCode(null);
  }

  const loadAnalytics = useCallback(async () => {
    setAnalyticsLoading(true);
    try {
      const res = await fetch('/api/analytics/summary', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch {
      // handled gracefully in empty state
    } finally {
      setAnalyticsLoading(false);
    }
  }, [authToken, onLogout]);

  useEffect(() => {
    if (section === 'analytics' || section === 'inquiries') {
      loadAnalytics();
    }
  }, [section, loadAnalytics]);

  const loadGeneratedFiles = useCallback(
    async (slug: string) => {
      setFilesLoading(true);
      try {
        const res = await fetch(`/api/admin/files/${encodeURIComponent(slug)}`, {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (res.status === 401) {
          onLogout();
          return;
        }
        if (res.ok) {
          setGeneratedCode(await res.json());
        }
      } finally {
        setFilesLoading(false);
      }
    },
    [authToken, onLogout]
  );

  useEffect(() => {
    if (section === 'pages' && editorTab === 'files' && selectedSlug) {
      loadGeneratedFiles(selectedSlug);
    }
  }, [section, editorTab, selectedSlug, loadGeneratedFiles]);

  async function handleSaveDraft() {
    if (!draft) return;
    setSaving(true);
    setError('');
    setSaveNotice('');
    try {
      const res = await fetch(`/api/pages/${encodeURIComponent(draft.slug)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(draft),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save changes.');
      }
      const updatedList = pages.map((p) => (p.slug === data.slug ? data : p));
      onPagesUpdated(updatedList);
      setDraft(structuredClone(data));
      setDirty(false);
      setSaveNotice(`Saved ${data.generatedFiles?.blocksFile || 'configuration'}`);
      if (editorTab === 'files') {
        loadGeneratedFiles(data.slug);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCreatePage(e: FormEvent) {
    e.preventDefault();
    setCreateError('');
    const slug = newPageSlug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    if (!newPageName.trim() || !slug) {
      setCreateError('Please enter both a page title and valid URL slug.');
      return;
    }

    setCreating(true);
    try {
      const res = await fetch('/api/pages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          name: newPageName.trim(),
          slug,
          industry: newPageIndustry,
          templateSlug: newTemplateSlug || undefined,
          seoTitle: newSeoTitle.trim(),
          seoDescription: newSeoDesc.trim(),
        }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not create page.');
      }
      const nextPages = [...pages, data];
      onPagesUpdated(nextPages);
      setCreateOpen(false);
      setNewPageName('');
      setNewPageSlug('');
      setNewTemplateSlug('');
      setNewSeoTitle('');
      setNewSeoDesc('');
      setSection('pages');
      setEditorTab('blocks');
      setSelectedSlug(data.slug);
      setDraft(structuredClone(data));
      setDirty(false);
      setSaveNotice(`Created ${data.generatedFiles?.blocksFile} (served via DynamicPageRenderer)`);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Page creation failed.');
    } finally {
      setCreating(false);
    }
  }

  async function handleDeletePage(slug: string) {
    if (pages.length <= 1) {
      setError('At least one page must remain active.');
      return;
    }
    try {
      const res = await fetch(`/api/pages/${encodeURIComponent(slug)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Could not delete page.');
      }
      const remaining = pages.filter((p) => p.slug !== slug);
      onPagesUpdated(remaining);
      await loadDomains();
      setDirty(false);
      selectPage(remaining[0].slug);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  }

  async function handleTogglePublished(target: PageDocument) {
    setError('');
    setSaveNotice('');
    try {
      const res = await fetch(`/api/pages/${encodeURIComponent(target.slug)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ ...target, published: !target.published }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not update page status.');
      }
      const updatedList = pages.map((p) => (p.slug === data.slug ? data : p));
      onPagesUpdated(updatedList);
      if (draft?.slug === data.slug && !dirty) {
        setDraft(structuredClone(data));
      }
      setSaveNotice(
        `${data.name} is now ${data.published ? 'Published' : 'Draft'}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Status update failed.');
    }
  }

  const updateDraft = (updater: (prev: PageDocument) => PageDocument) => {
    setDraft((prev) => {
      if (!prev) return prev;
      setDirty(true);
      setSaveNotice('');
      return updater(prev);
    });
  };

  const updateBranding = (updater: (prev: PageBrandingConfig) => PageBrandingConfig) => {
    updateDraft((prev) => ({
      ...prev,
      branding: updater(prev.branding || {}),
    }));
  };

  async function handleLogoUpload(file: File | undefined) {
    if (!file || !draft) return;
    setError('');
    if (file.size > 4 * 1024 * 1024) {
      setError('Logo image must be 4 MB or smaller.');
      return;
    }
    setLogoUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read logo file.'));
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          filename: file.name,
          slug: draft.slug,
          dataUrl,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.url) {
        throw new Error(body.error || 'Logo upload failed.');
      }
      updateBranding((prev) => ({ ...prev, logoUrl: body.url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Logo upload failed.');
    } finally {
      setLogoUploading(false);
    }
  }

  const filteredAllPages = pages.filter((p) => {
    const q = pageSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q) ||
      p.industry.toLowerCase().includes(q) ||
      p.seo.title.toLowerCase().includes(q);
    const matchesIndustry =
      pageIndustryFilter === 'all' || p.industry === pageIndustryFilter;
    const matchesStatus =
      pageStatusFilter === 'all' ||
      (pageStatusFilter === 'published' ? p.published : !p.published);
    return matchesSearch && matchesIndustry && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-label="Toggle admin sidebar"
            className="p-2 rounded-lg border border-slate-200"
          >
            {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
          <span className="font-display font-bold text-base">Fieldcraft Studio</span>
        </div>
        <button
          type="button"
          onClick={onExitAdmin}
          className="text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          View Site
        </button>
      </div>

      {/* Left Sidebar */}
      <aside
        className={`${
          mobileNavOpen ? 'fixed inset-0 z-40 flex' : 'hidden'
        } lg:static lg:flex lg:w-64 lg:shrink-0 flex-col bg-white border-r border-slate-200`}
      >
        <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between">
          <span className="font-display font-bold text-base tracking-tight">
            Fieldcraft Studio
          </span>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="lg:hidden p-1 text-slate-500"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="p-3 space-y-1 flex-1">
          <button
            type="button"
            onClick={() => {
              setSection('all-pages');
              setMobileNavOpen(false);
            }}
            className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              section === 'all-pages'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <LayoutList className="w-4 h-4" />
              <span>All Pages</span>
            </span>
            <span
              className={`text-xs tabular-nums ${
                section === 'all-pages' ? 'text-slate-300' : 'text-slate-400'
              }`}
            >
              {pages.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSection('pages');
              setMobileNavOpen(false);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              section === 'pages'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Block Editor</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSection('domains');
              setMobileNavOpen(false);
            }}
            className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              section === 'domains'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Globe className="w-4 h-4" />
              <span>Domains &amp; Deploy</span>
            </span>
            <span
              className={`text-xs tabular-nums ${
                section === 'domains' ? 'text-slate-300' : 'text-slate-400'
              }`}
            >
              {domains.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSection('subscriptions');
              setMobileNavOpen(false);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              section === 'subscriptions'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>Subscriptions</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSection('analytics');
              setMobileNavOpen(false);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              section === 'analytics'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Analytics</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSection('inquiries');
              setMobileNavOpen(false);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              section === 'inquiries'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>Inquiries</span>
          </button>
        </nav>

        <div className="p-3 border-t border-slate-200 space-y-1">
          <button
            type="button"
            onClick={onExitAdmin}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <span>Open Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-red-50 hover:text-red-700"
          >
            <span>Sign Out</span>
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 min-w-0">
            <span className="font-medium text-slate-900 whitespace-nowrap">Admin Studio</span>
            <span aria-hidden="true">/</span>
            <span className="truncate">
              {section === 'all-pages'
                ? 'All Created Pages'
                : section === 'pages'
                ? `Block Editor / ${draft?.name || 'Pages'}`
                : section === 'domains'
                ? 'Custom Domains & cPanel Export'
                : section === 'subscriptions'
                ? 'Subscriptions & GCash Records'
                : section === 'analytics'
                ? 'Traffic & Conversions'
                : 'Customer Inquiries'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {(section === 'all-pages' || section === 'pages') && (
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Page</span>
              </button>
            )}
            {section === 'pages' && (
              <button
                type="button"
                disabled={!dirty || saving}
                onClick={handleSaveDraft}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold transition-colors disabled:opacity-45 whitespace-nowrap shrink-0"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : dirty ? 'Save Changes' : 'Saved'}</span>
              </button>
            )}
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {saveNotice && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{saveNotice}</span>
            </div>
          )}

          {error && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {section === 'all-pages' && (
            <div className="space-y-5">
              {/* Header & Summary Strip */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h1 className="font-display text-xl font-bold text-slate-900">
                    All Created Pages
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600">
                    <span className="tabular-nums font-medium text-slate-900">{pages.length}</span> total pages
                    <span className="mx-2 text-slate-300">·</span>
                    <span className="tabular-nums font-medium text-slate-900">
                      {pages.filter((p) => p.published).length}
                    </span>{' '}
                    published
                    <span className="mx-2 text-slate-300">·</span>
                    <span className="tabular-nums font-medium text-slate-900">
                      {pages.reduce((sum, p) => sum + p.blocks.length, 0)}
                    </span>{' '}
                    rendered blocks
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={pageSearch}
                      onChange={(e) => setPageSearch(e.target.value)}
                      placeholder="Filter by title or slug..."
                      className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 w-48 sm:w-56"
                    />
                  </div>
                  <select
                    value={pageIndustryFilter}
                    onChange={(e) => setPageIndustryFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                  >
                    <option value="all">All Industries</option>
                    <option value="clinic">Clinic</option>
                    <option value="dental">Dental</option>
                    <option value="fitness">Fitness &amp; Pilates</option>
                    <option value="massage">Massage</option>
                    <option value="spa">Spa</option>
                    <option value="salon">Salon</option>
                    <option value="restaurant">Restaurant</option>
                    <option value="cafe">Cafe</option>
                    <option value="bakery">Artisan Bakery</option>
                    <option value="hotels">Hotels</option>
                    <option value="resort">Resort</option>
                    <option value="catering">Catering</option>
                    <option value="architecture">Architecture</option>
                    <option value="realestate">Real Estate</option>
                    <option value="photography">Photography</option>
                    <option value="custom">Custom</option>
                  </select>
                  <select
                    value={pageStatusFilter}
                    onChange={(e) =>
                      setPageStatusFilter(e.target.value as 'all' | 'published' | 'draft')
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                  >
                    <option value="all">All Statuses</option>
                    <option value="published">Published Only</option>
                    <option value="draft">Drafts Only</option>
                  </select>
                </div>
              </div>

              {/* Desktop Table View */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <th className="py-3 px-5">Page</th>
                        <th className="py-3 px-4">Industry</th>
                        <th className="py-3 px-4">Route &amp; Domains</th>
                        <th className="py-3 px-4 text-right">Blocks</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Export</th>
                        <th className="py-3 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-sm">
                      {filteredAllPages.map((p) => {
                        const boundDomains = domains.filter((d) => d.slug === p.slug);
                        const primaryDom =
                          boundDomains.find((d) => d.isPrimary)?.domain ||
                          boundDomains[0]?.domain;
                        const deployStatus = p.deployment?.status || 'not_exported';

                        return (
                          <tr key={p.slug} className="hover:bg-slate-50/80">
                            <td className="py-3.5 px-5 max-w-xs">
                              <button
                                type="button"
                                onClick={() => {
                                  selectPage(p.slug);
                                  setEditorTab('blocks');
                                  setSection('pages');
                                }}
                                className="font-semibold text-slate-900 hover:underline text-left block truncate"
                              >
                                {p.name}
                              </button>
                              <p className="text-xs text-slate-500 truncate">{p.tagline}</p>
                            </td>
                            <td className="py-3.5 px-4 text-xs font-medium text-slate-700 capitalize whitespace-nowrap">
                              {p.industry}
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="text-xs font-mono text-slate-800">/p/{p.slug}</p>
                              <p className="text-[11px] font-mono text-slate-500 truncate max-w-[230px]">
                                {primaryDom
                                  ? `${primaryDom}${boundDomains.length > 1 ? ` (+${boundDomains.length - 1})` : ''}`
                                  : 'No custom domain'}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 text-right tabular-nums font-medium text-slate-700">
                              {p.blocks.length}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleTogglePublished(p)}
                                className={`text-xs font-medium hover:underline ${
                                  p.published ? 'text-emerald-700' : 'text-amber-700'
                                }`}
                              >
                                {p.published ? 'Published' : 'Draft'}
                              </button>
                            </td>
                            <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                              <span
                                className={`font-medium ${
                                  deployStatus === 'exported'
                                    ? 'text-emerald-700'
                                    : deployStatus === 'needs_rebuild'
                                    ? 'text-amber-700'
                                    : 'text-slate-400'
                                }`}
                              >
                                {deployStatus === 'exported'
                                  ? 'Exported'
                                  : deployStatus === 'needs_rebuild'
                                  ? 'Needs Rebuild'
                                  : 'Not Exported'}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    selectPage(p.slug);
                                    setEditorTab('blocks');
                                    setSection('pages');
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-xs font-medium text-slate-800"
                                >
                                  <Pencil className="w-3 h-3" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDeployFocusSlug(p.slug);
                                    setSection('domains');
                                  }}
                                  className="px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700"
                                >
                                  Deploy
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    selectPage(p.slug);
                                    setEditorTab('seo');
                                    setSection('pages');
                                  }}
                                  className="px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700"
                                >
                                  SEO
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onViewPage(p.slug)}
                                  aria-label={`View ${p.name}`}
                                  className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-slate-700"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                {pages.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeletePage(p.slug)}
                                    aria-label={`Delete ${p.name}`}
                                    className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-red-50 text-slate-400 hover:text-red-600"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile List View */}
                <div className="md:hidden divide-y divide-slate-200">
                  {filteredAllPages.map((p) => (
                    <div key={p.slug} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-slate-900 truncate">{p.name}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            <span className="capitalize">{p.industry}</span>
                            <span className="mx-1.5">·</span>
                            <span className="font-mono">/p/{p.slug}</span>
                            <span className="mx-1.5">·</span>
                            <span className="tabular-nums">{p.blocks.length} blocks</span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleTogglePublished(p)}
                          className={`text-xs font-medium shrink-0 ${
                            p.published ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {p.published ? 'Published' : 'Draft'}
                        </button>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            selectPage(p.slug);
                            setEditorTab('blocks');
                            setSection('pages');
                          }}
                          className="px-3 py-1.5 rounded-md bg-slate-900 text-white text-xs font-medium"
                        >
                          Edit Blocks
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            selectPage(p.slug);
                            setEditorTab('seo');
                            setSection('pages');
                          }}
                          className="px-3 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700"
                        >
                          SEO
                        </button>
                        <button
                          type="button"
                          onClick={() => onViewPage(p.slug)}
                          className="px-3 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700"
                        >
                          View Live
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {filteredAllPages.length === 0 && (
                  <div className="p-10 text-center space-y-2">
                    <p className="text-sm font-medium text-slate-700">
                      No pages match your current filter.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setPageSearch('');
                        setPageIndustryFilter('all');
                        setPageStatusFilter('all');
                      }}
                      className="text-xs font-semibold text-slate-900 underline"
                    >
                      Clear filters
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {section === 'pages' && draft && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              {/* Page Directory Column */}
              <div className="xl:col-span-3 space-y-2">
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-xs font-semibold text-slate-500">
                    Managed Pages ({pages.length})
                  </h2>
                </div>
                <div className="space-y-1.5">
                  {pages.map((p) => {
                    const active = p.slug === draft.slug;
                    return (
                      <div
                        key={p.slug}
                        className={`rounded-xl border p-3 transition-colors ${
                          active
                            ? 'border-slate-900 bg-white'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => selectPage(p.slug)}
                          className="w-full text-left space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-slate-900 truncate">
                              {p.name}
                            </span>
                            <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap shrink-0">
                              {p.published ? 'Live' : 'Draft'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <span className="font-mono truncate">/p/{p.slug}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums shrink-0">{p.blocks.length} blocks</span>
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Active Page Workspace */}
              <div className="xl:col-span-9 space-y-5">
                <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{draft.industry.charAt(0).toUpperCase() + draft.industry.slice(1)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">/p/{draft.slug}</span>
                    </div>
                    <h1 className="font-display text-xl font-bold text-slate-900 truncate">
                      {draft.name}
                    </h1>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <div className="inline-flex flex-wrap p-1 rounded-lg bg-slate-100 border border-slate-200">
                      {(['blocks', 'branding', 'seo', 'files', 'preview'] as EditorTab[]).map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setEditorTab(tab)}
                          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            editorTab === tab
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {tab === 'blocks'
                            ? 'Blocks'
                            : tab === 'branding'
                            ? 'Header & Footer'
                            : tab === 'seo'
                            ? 'SEO & Theme'
                            : tab === 'files'
                            ? 'Generated Files'
                            : 'Preview'}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setDeployFocusSlug(draft.slug);
                        setSection('domains');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>Domains &amp; Export</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onViewPage(draft.slug)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Open Live</span>
                    </button>
                  </div>
                </div>

                {editorTab === 'blocks' && (
                  <AdminBlockEditor
                    blocks={draft.blocks}
                    authToken={authToken}
                    pageSlug={draft.slug}
                    onChange={(nextBlocks) =>
                      updateDraft((prev) => ({ ...prev, blocks: nextBlocks }))
                    }
                  />
                )}

                {editorTab === 'branding' && (
                  <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-8">
                    {/* Logo & Brand Mark */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <h2 className="text-sm font-semibold text-slate-900">
                            Brand Logo &amp; Page Header
                          </h2>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Configure the logo emblem, custom image, anchor links, and primary button shown in this page&apos;s header.
                          </p>
                        </div>
                        <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 shrink-0">
                          <BrandLogoMark
                            name={draft.name}
                            palette={draft.theme.palette}
                            logoUrl={draft.branding?.logoUrl}
                            style={draft.branding?.logoMarkStyle || 'arch'}
                            size="sm"
                          />
                          <span className="text-xs font-semibold text-slate-900">{draft.name}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="block space-y-1.5">
                          <span className="text-xs font-medium text-slate-700">
                            Vector Emblem Style (used when no image logo is uploaded)
                          </span>
                          <select
                            value={draft.branding?.logoMarkStyle || 'arch'}
                            onChange={(e) =>
                              updateBranding((prev) => ({
                                ...prev,
                                logoMarkStyle: e.target.value as LogoMarkStyle,
                              }))
                            }
                            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                          >
                            <option value="arch">Architectural Arch</option>
                            <option value="monogram">Brand Initial Monogram</option>
                            <option value="botanical">Botanical Leaf</option>
                            <option value="grid">Geometric Grid</option>
                            <option value="crest">Shield Crest</option>
                          </select>
                        </label>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-700">
                              Custom Logo Image URL (optional)
                            </span>
                            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 cursor-pointer">
                              <Upload className="w-3 h-3" />
                              <span>{logoUploading ? 'Uploading...' : 'Upload Logo'}</span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                className="sr-only"
                                onChange={(e) => {
                                  handleLogoUpload(e.target.files?.[0]);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                          </div>
                          <input
                            type="text"
                            value={draft.branding?.logoUrl || ''}
                            onChange={(e) =>
                              updateBranding((prev) => ({ ...prev, logoUrl: e.target.value }))
                            }
                            placeholder="/uploads/... or https://..."
                            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="block space-y-1.5">
                          <span className="text-xs font-medium text-slate-700">Header CTA Button Label</span>
                          <input
                            type="text"
                            value={draft.branding?.headerCtaLabel || ''}
                            onChange={(e) =>
                              updateBranding((prev) => ({ ...prev, headerCtaLabel: e.target.value }))
                            }
                            placeholder="Book Visit"
                            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                          />
                        </label>
                        <label className="block space-y-1.5">
                          <span className="text-xs font-medium text-slate-700">Header CTA Anchor Target</span>
                          <input
                            type="text"
                            value={draft.branding?.headerCtaTarget || ''}
                            onChange={(e) =>
                              updateBranding((prev) => ({ ...prev, headerCtaTarget: e.target.value }))
                            }
                            placeholder={`#${draft.slug}-cta`}
                            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                          />
                        </label>
                      </div>

                      {/* Header Nav Links */}
                      <div className="space-y-2.5 pt-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-slate-700">
                            Header Navigation Links (up to 5)
                          </span>
                          {(draft.branding?.navLinks?.length || 0) < 5 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateBranding((prev) => ({
                                  ...prev,
                                  navLinks: [
                                    ...(prev.navLinks || []),
                                    { label: 'Section', target: `#${draft.slug}-cta` },
                                  ],
                                }))
                              }
                              className="text-xs font-medium text-slate-800 hover:underline"
                            >
                              + Add Link
                            </button>
                          )}
                        </div>
                        <div className="space-y-2">
                          {(draft.branding?.navLinks || []).map((link, idx) => (
                            <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                              <input
                                type="text"
                                value={link.label}
                                onChange={(e) => {
                                  const next = [...(draft.branding?.navLinks || [])];
                                  next[idx] = { ...link, label: e.target.value };
                                  updateBranding((prev) => ({ ...prev, navLinks: next }));
                                }}
                                placeholder="Link Label"
                                className="sm:col-span-5 px-3 py-1.5 rounded-md border border-slate-300 text-xs"
                              />
                              <input
                                type="text"
                                value={link.target}
                                onChange={(e) => {
                                  const next = [...(draft.branding?.navLinks || [])];
                                  next[idx] = { ...link, target: e.target.value };
                                  updateBranding((prev) => ({ ...prev, navLinks: next }));
                                }}
                                placeholder="#section-id"
                                className="sm:col-span-6 px-3 py-1.5 rounded-md border border-slate-300 text-xs font-mono"
                              />
                              <button
                                type="button"
                                aria-label="Remove nav link"
                                onClick={() =>
                                  updateBranding((prev) => ({
                                    ...prev,
                                    navLinks: (prev.navLinks || []).filter((_, i) => i !== idx),
                                  }))
                                }
                                className="sm:col-span-1 p-1.5 text-slate-400 hover:text-red-600 justify-self-end"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Footer Contact & Description */}
                    <div className="border-t border-slate-200 pt-6 space-y-4">
                      <h2 className="text-sm font-semibold text-slate-900">
                        Modern Footer Layout &amp; Business Details
                      </h2>
                      <label className="block space-y-1.5">
                        <span className="text-xs font-medium text-slate-700">Footer Brand Summary</span>
                        <textarea
                          rows={2}
                          value={draft.branding?.footerTagline || ''}
                          onChange={(e) =>
                            updateBranding((prev) => ({ ...prev, footerTagline: e.target.value }))
                          }
                          placeholder={draft.tagline}
                          className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                        />
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="block space-y-1.5">
                          <span className="text-xs font-medium text-slate-700">Street Address</span>
                          <input
                            type="text"
                            value={draft.branding?.footerAddress || ''}
                            onChange={(e) =>
                              updateBranding((prev) => ({ ...prev, footerAddress: e.target.value }))
                            }
                            placeholder="123 Main St, Suite 200"
                            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                          />
                        </label>
                        <label className="block space-y-1.5">
                          <span className="text-xs font-medium text-slate-700">Operating Hours</span>
                          <input
                            type="text"
                            value={draft.branding?.footerHours || ''}
                            onChange={(e) =>
                              updateBranding((prev) => ({ ...prev, footerHours: e.target.value }))
                            }
                            placeholder="Mon – Sat · 8:00 AM – 6:00 PM"
                            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                          />
                        </label>
                        <label className="block space-y-1.5">
                          <span className="text-xs font-medium text-slate-700">Phone Number</span>
                          <input
                            type="text"
                            value={draft.branding?.footerPhone || ''}
                            onChange={(e) =>
                              updateBranding((prev) => ({ ...prev, footerPhone: e.target.value }))
                            }
                            placeholder="(206) 555-0184"
                            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm tabular-nums"
                          />
                        </label>
                        <label className="block space-y-1.5">
                          <span className="text-xs font-medium text-slate-700">Public Contact Email</span>
                          <input
                            type="email"
                            value={draft.branding?.footerEmail || ''}
                            onChange={(e) =>
                              updateBranding((prev) => ({ ...prev, footerEmail: e.target.value }))
                            }
                            placeholder={`hello@${draft.slug}.example.com`}
                            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                          />
                        </label>
                      </div>
                    </div>

                    {/* Social Link Icons */}
                    <div className="border-t border-slate-200 pt-6 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-sm font-semibold text-slate-900">
                            Social Link Icons
                          </h2>
                          <p className="text-xs text-slate-500">
                            Rendered as accessible icon links inside the page footer.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateBranding((prev) => ({
                              ...prev,
                              socialLinks: [
                                ...(prev.socialLinks || []),
                                {
                                  platform: 'instagram',
                                  url: `https://instagram.com/${draft.slug}`,
                                  label: 'Instagram',
                                },
                              ],
                            }))
                          }
                          className="text-xs font-medium text-slate-800 hover:underline"
                        >
                          + Add Social Link
                        </button>
                      </div>

                      <div className="space-y-2.5">
                        {(draft.branding?.socialLinks || []).map((social, idx) => (
                          <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center rounded-lg border border-slate-200 p-2.5 bg-slate-50/50">
                            <div className="sm:col-span-3 flex items-center gap-2">
                              <span className="w-7 h-7 rounded-md bg-white border border-slate-200 flex items-center justify-center shrink-0 text-slate-700">
                                <SocialPlatformIcon platform={social.platform} />
                              </span>
                              <select
                                value={social.platform}
                                onChange={(e) => {
                                  const next = [...(draft.branding?.socialLinks || [])];
                                  const platform = e.target.value as SocialPlatform;
                                  next[idx] = { ...social, platform };
                                  updateBranding((prev) => ({ ...prev, socialLinks: next }));
                                }}
                                className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 text-xs bg-white"
                              >
                                <option value="instagram">Instagram</option>
                                <option value="facebook">Facebook</option>
                                <option value="x">X (Twitter)</option>
                                <option value="linkedin">LinkedIn</option>
                                <option value="youtube">YouTube</option>
                                <option value="tiktok">TikTok</option>
                                <option value="website">Website</option>
                              </select>
                            </div>
                            <input
                              type="url"
                              value={social.url}
                              onChange={(e) => {
                                const next = [...(draft.branding?.socialLinks || [])];
                                next[idx] = { ...social, url: e.target.value };
                                updateBranding((prev) => ({ ...prev, socialLinks: next }));
                              }}
                              placeholder="https://..."
                              className="sm:col-span-6 px-3 py-1.5 rounded-md border border-slate-300 text-xs font-mono bg-white"
                            />
                            <input
                              type="text"
                              value={social.label || ''}
                              onChange={(e) => {
                                const next = [...(draft.branding?.socialLinks || [])];
                                next[idx] = { ...social, label: e.target.value };
                                updateBranding((prev) => ({ ...prev, socialLinks: next }));
                              }}
                              placeholder="Aria label"
                              className="sm:col-span-2 px-2.5 py-1.5 rounded-md border border-slate-300 text-xs bg-white"
                            />
                            <button
                              type="button"
                              aria-label="Remove social link"
                              onClick={() =>
                                updateBranding((prev) => ({
                                  ...prev,
                                  socialLinks: (prev.socialLinks || []).filter((_, i) => i !== idx),
                                }))
                              }
                              className="sm:col-span-1 p-1.5 text-slate-400 hover:text-red-600 justify-self-end"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {editorTab === 'seo' && (
                  <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
                    <div className="space-y-4">
                      <h2 className="text-sm font-semibold text-slate-900">
                        Page Identity & Theme
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="block space-y-1.5">
                          <span className="text-xs font-medium text-slate-700">Page Name</span>
                          <input
                            type="text"
                            value={draft.name}
                            onChange={(e) =>
                              updateDraft((prev) => ({ ...prev, name: e.target.value }))
                            }
                            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                          />
                        </label>
                        <label className="block space-y-1.5">
                          <span className="text-xs font-medium text-slate-700">Industry</span>
                          <select
                            value={draft.industry}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                industry: e.target.value as IndustryType,
                              }))
                            }
                            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                          >
                            <option value="clinic">Clinic</option>
                            <option value="dental">Dental Studio</option>
                            <option value="fitness">Fitness &amp; Pilates</option>
                            <option value="massage">Massage Studio</option>
                            <option value="spa">Thermal Spa</option>
                            <option value="salon">Hair &amp; Botanical Salon</option>
                            <option value="restaurant">Restaurant</option>
                            <option value="cafe">Cafe &amp; Roastery</option>
                            <option value="bakery">Artisan Bakery</option>
                            <option value="hotels">Hotels</option>
                            <option value="resort">Resort</option>
                            <option value="catering">Catering &amp; Food Services</option>
                            <option value="architecture">Architecture Studio</option>
                            <option value="realestate">Luxury Real Estate</option>
                            <option value="photography">Photography Studio</option>
                            <option value="custom">Custom Industry</option>
                          </select>
                        </label>
                        <label className="block space-y-1.5">
                          <span className="text-xs font-medium text-slate-700">Color Palette</span>
                          <select
                            value={draft.theme.palette}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                theme: { ...prev.theme, palette: e.target.value as PaletteId },
                              }))
                            }
                            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                          >
                            {Object.values(PALETTE_MAP).map((pal) => (
                              <option key={pal.id} value={pal.id}>
                                {pal.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="block space-y-1.5">
                          <span className="text-xs font-medium text-slate-700">Heading Typography</span>
                          <select
                            value={draft.theme.displayFont}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                theme: {
                                  ...prev.theme,
                                  displayFont: e.target.value as 'sans' | 'serif',
                                },
                              }))
                            }
                            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                          >
                            <option value="sans">Plus Jakarta Sans (Architectural)</option>
                            <option value="serif">Cormorant Garamond (Editorial)</option>
                          </select>
                        </label>
                      </div>

                      <label className="flex items-center gap-2.5 pt-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draft.published}
                          onChange={(e) =>
                            updateDraft((prev) => ({ ...prev, published: e.target.checked }))
                          }
                          className="rounded border-slate-300"
                        />
                        <span className="text-sm text-slate-700">
                          Published in public navigation bar
                        </span>
                      </label>
                    </div>

                    <div className="border-t border-slate-200 pt-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-slate-900">
                          Search Engine Optimization (SEO)
                        </h2>
                        <span className="text-xs text-slate-500">
                          Injected dynamically into document head
                        </span>
                      </div>

                      <div className="space-y-4">
                        <label className="block space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-700">Meta Title</span>
                            <span className="tabular-nums text-slate-500">
                              {draft.seo.title.length} / 60 chars
                            </span>
                          </div>
                          <input
                            type="text"
                            value={draft.seo.title}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                seo: { ...prev.seo, title: e.target.value },
                              }))
                            }
                            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                          />
                        </label>

                        <label className="block space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-700">Meta Description</span>
                            <span className="tabular-nums text-slate-500">
                              {draft.seo.description.length} / 160 chars
                            </span>
                          </div>
                          <textarea
                            rows={3}
                            value={draft.seo.description}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                seo: { ...prev.seo, description: e.target.value },
                              }))
                            }
                            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                          />
                        </label>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <label className="block space-y-1.5">
                            <span className="text-xs font-medium text-slate-700">SEO Keywords</span>
                            <input
                              type="text"
                              value={draft.seo.keywords}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  seo: { ...prev.seo, keywords: e.target.value },
                                }))
                              }
                              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                            />
                          </label>
                          <label className="block space-y-1.5">
                            <span className="text-xs font-medium text-slate-700">Canonical Slug</span>
                            <input
                              type="text"
                              value={draft.seo.canonicalSlug}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  seo: { ...prev.seo, canonicalSlug: e.target.value },
                                }))
                              }
                              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                            />
                          </label>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <label className="block space-y-1.5">
                            <span className="text-xs font-medium text-slate-700">OpenGraph Title</span>
                            <input
                              type="text"
                              value={draft.seo.ogTitle}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  seo: { ...prev.seo, ogTitle: e.target.value },
                                }))
                              }
                              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                            />
                          </label>
                          <label className="block space-y-1.5">
                            <span className="text-xs font-medium text-slate-700">OpenGraph Description</span>
                            <input
                              type="text"
                              value={draft.seo.ogDescription}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  seo: { ...prev.seo, ogDescription: e.target.value },
                                }))
                              }
                              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                            />
                          </label>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <label className="block space-y-1.5">
                            <span className="text-xs font-medium text-slate-700">
                              OpenGraph Image URL (optional override)
                            </span>
                            <input
                              type="text"
                              value={draft.seo.ogImage || ''}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  seo: { ...prev.seo, ogImage: e.target.value },
                                }))
                              }
                              placeholder="Defaults to lead hero image"
                              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                            />
                          </label>
                          <label className="block space-y-1.5">
                            <span className="text-xs font-medium text-slate-700">
                              Favicon Image URL (optional override)
                            </span>
                            <input
                              type="text"
                              value={draft.seo.faviconUrl || ''}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  seo: { ...prev.seo, faviconUrl: e.target.value },
                                }))
                              }
                              placeholder="Auto-generates branded SVG if empty"
                              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                            />
                          </label>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
                          <label className="block space-y-1.5">
                            <span className="text-xs font-medium text-slate-700">
                              Standalone Contact Email (for cPanel exports)
                            </span>
                            <input
                              type="email"
                              value={draft.contactEmail || ''}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  contactEmail: e.target.value,
                                }))
                              }
                              placeholder="concierge@clientdomain.com"
                              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                            />
                          </label>
                          <label className="block space-y-1.5">
                            <span className="text-xs font-medium text-slate-700">
                              Standalone Form Webhook URL (optional HTTPS)
                            </span>
                            <input
                              type="url"
                              value={draft.inquiryWebhookUrl || ''}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  inquiryWebhookUrl: e.target.value,
                                }))
                              }
                              placeholder="https://formspree.io/f/..."
                              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                            />
                          </label>
                        </div>

                        <label className="flex items-center gap-2.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={draft.seo.noIndex}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                seo: { ...prev.seo, noIndex: e.target.checked },
                              }))
                            }
                            className="rounded border-slate-300"
                          />
                          <span className="text-xs text-slate-600">
                            Exclude page from search indexing (noindex)
                          </span>
                        </label>
                      </div>
                    </div>

                    {pages.length > 1 && (
                      <div className="border-t border-slate-200 pt-5 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleDeletePage(draft.slug)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 text-xs font-medium text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete Page</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {editorTab === 'files' && (
                  <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                          <FileCode2 className="w-4 h-4 text-slate-600" />
                          <span>Generated Page Renderer & Blocks Files</span>
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">
                          Creating or saving a page writes both the structured blocks JSON file and a dedicated React renderer component on disk.
                        </p>
                      </div>
                    </div>

                    {filesLoading ? (
                      <div className="space-y-3">
                        <div className="h-32 bg-slate-100 rounded-lg animate-pulse" />
                        <div className="h-40 bg-slate-100 rounded-lg animate-pulse" />
                      </div>
                    ) : generatedCode ? (
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <p className="text-xs font-mono font-medium text-slate-700">
                            {generatedCode.rendererFile}
                          </p>
                          <pre className="p-4 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                            {generatedCode.rendererContent}
                          </pre>
                        </div>

                        <div className="space-y-1.5">
                          <p className="text-xs font-mono font-medium text-slate-700">
                            {generatedCode.blocksFile}
                          </p>
                          <pre className="p-4 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto max-h-80 leading-relaxed">
                            {generatedCode.blocksContent}
                          </pre>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">Save the page to inspect generated files.</p>
                    )}
                  </div>
                )}

                {editorTab === 'preview' && (
                  <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
                    <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
                      <span>Live Draft Preview — {draft.name}</span>
                      <span>{dirty ? 'Unsaved draft changes reflected' : 'Synced with saved file'}</span>
                    </div>
                    <BlockRenderer page={draft} previewMode />
                  </div>
                )}
              </div>
            </div>
          )}

          {section === 'domains' && (
            <AdminDomainDeployPanel
              pages={pages}
              domains={domains}
              authToken={authToken}
              initialSlug={deployFocusSlug || draft?.slug}
              onDomainsUpdated={(next) => setDomains(next)}
              onRefreshPages={refreshPages}
              onLogout={onLogout}
              onEditPage={(slug) => {
                selectPage(slug);
                setEditorTab('blocks');
                setSection('pages');
              }}
            />
          )}

          {section === 'subscriptions' && (
            <AdminSubscriptionsPanel
              authToken={authToken}
              onUnauthorized={onLogout}
              onOpenSubscribePage={onOpenSubscribePage}
            />
          )}

          {section === 'analytics' && (
            <div className="space-y-6">
              {analyticsLoading && !analytics ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-28 rounded-xl bg-white border border-slate-200 animate-pulse" />
                  ))}
                </div>
              ) : analytics ? (
                <>
                  {/* 4-column KPI strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
                      <p className="text-xs font-medium text-slate-500">Total Page Views</p>
                      <p className="font-display text-3xl font-bold tabular-nums">
                        {analytics.totalViews.toLocaleString()}
                      </p>
                      <p className="text-xs text-slate-500">Across {analytics.pages.length} live pages</p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
                      <p className="text-xs font-medium text-slate-500">Device Split</p>
                      <p className="font-display text-3xl font-bold tabular-nums">
                        {analytics.totalViews > 0
                          ? `${Math.round((analytics.totalMobileViews / analytics.totalViews) * 100)}%`
                          : '0%'}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        Mobile ({analytics.totalMobileViews.toLocaleString()}) · Desktop ({analytics.totalDesktopViews.toLocaleString()})
                      </p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
                      <p className="text-xs font-medium text-slate-500">Lead Inquiries</p>
                      <p className="font-display text-3xl font-bold tabular-nums">
                        {analytics.totalInquiries.toLocaleString()}
                      </p>
                      <p className="text-xs text-slate-500">Bookings & quote submissions</p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
                      <p className="text-xs font-medium text-slate-500">Conversion Rate</p>
                      <p className="font-display text-3xl font-bold tabular-nums">
                        {analytics.overallConversionRate.toFixed(1)}%
                      </p>
                      <p className="text-xs text-slate-500">Inquiries per page visit</p>
                    </div>
                  </div>

                  {/* 7-day SVG traffic chart */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-sm font-semibold text-slate-900">
                          7-Day Page Traffic Trend
                        </h2>
                        <p className="text-xs text-slate-500">
                          Daily combined page visits across all industry landing pages
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={loadAnalytics}
                        className="text-xs font-medium text-slate-600 hover:text-slate-900"
                      >
                        Refresh
                      </button>
                    </div>
                    <TrafficBarChart points={analytics.dailyTrend} />
                  </div>

                  {/* Per-page performance table */}
                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-200">
                      <h2 className="text-sm font-semibold text-slate-900">
                        Performance by Industry Page
                      </h2>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                            <th className="py-3 px-5">Page</th>
                            <th className="py-3 px-4">Industry</th>
                            <th className="py-3 px-4 text-right">Views</th>
                            <th className="py-3 px-4 text-right">Desktop</th>
                            <th className="py-3 px-4 text-right">Mobile</th>
                            <th className="py-3 px-4 text-right">Inquiries</th>
                            <th className="py-3 px-5 text-right">Conv. Rate</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-sm">
                          {analytics.pages.map((row) => (
                            <tr key={row.slug} className="hover:bg-slate-50">
                              <td className="py-3 px-5 font-medium text-slate-900">
                                <button
                                  type="button"
                                  onClick={() => {
                                    selectPage(row.slug);
                                    setSection('pages');
                                  }}
                                  className="hover:underline text-left"
                                >
                                  {row.name}
                                </button>
                              </td>
                              <td className="py-3 px-4 text-slate-600 capitalize">
                                {row.industry}
                              </td>
                              <td className="py-3 px-4 text-right tabular-nums font-medium">
                                {row.views.toLocaleString()}
                              </td>
                              <td className="py-3 px-4 text-right tabular-nums text-slate-600">
                                {row.desktopViews.toLocaleString()}
                              </td>
                              <td className="py-3 px-4 text-right tabular-nums text-slate-600">
                                {row.mobileViews.toLocaleString()}
                              </td>
                              <td className="py-3 px-4 text-right tabular-nums font-medium">
                                {row.inquiries.toLocaleString()}
                              </td>
                              <td className="py-3 px-5 text-right tabular-nums text-slate-700">
                                {row.conversionRate.toFixed(1)}%
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              ) : (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
                  No analytics events recorded yet. Visit any industry page to begin tracking.
                </div>
              )}
            </div>
          )}

          {section === 'inquiries' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Submitted Visitor Inquiries
                  </h2>
                  <p className="text-xs text-slate-500">
                    Requests captured from CTA inquiry forms across industry pages
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Search className="w-3.5 h-3.5 text-slate-400" />
                  <select
                    value={inquiryFilter}
                    onChange={(e) => setInquiryFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                  >
                    <option value="all">All Pages</option>
                    {pages.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {analyticsLoading && !analytics ? (
                <div className="p-8 space-y-3">
                  <div className="h-12 bg-slate-100 rounded-lg animate-pulse" />
                  <div className="h-12 bg-slate-100 rounded-lg animate-pulse" />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <th className="py-3 px-5">Contact</th>
                        <th className="py-3 px-4">Page</th>
                        <th className="py-3 px-4">Request Detail</th>
                        <th className="py-3 px-5">Submitted</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-sm">
                      {(analytics?.inquiries || [])
                        .filter((inq) => inquiryFilter === 'all' || inq.slug === inquiryFilter)
                        .map((inq) => (
                          <tr key={inq.id} className="hover:bg-slate-50 align-top">
                            <td className="py-3.5 px-5">
                              <p className="font-medium text-slate-900">{inq.name}</p>
                              <p className="text-xs text-slate-500">{inq.email}</p>
                              {inq.phone && (
                                <p className="text-xs text-slate-500 tabular-nums">{inq.phone}</p>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                              {inq.pageName}
                            </td>
                            <td className="py-3.5 px-4 text-slate-600 max-w-md">
                              {inq.detail && (
                                <p className="text-xs font-medium text-slate-800 mb-0.5">
                                  {inq.detail}
                                </p>
                              )}
                              <p className="text-xs leading-relaxed">
                                {inq.message || 'No additional notes provided.'}
                              </p>
                            </td>
                            <td className="py-3.5 px-5 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                              {new Date(inq.createdAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </td>
                          </tr>
                        ))}
                      {(!analytics?.inquiries ||
                        analytics.inquiries.filter(
                          (inq) => inquiryFilter === 'all' || inq.slug === inquiryFilter
                        ).length === 0) && (
                        <tr>
                          <td colSpan={4} className="py-10 text-center text-sm text-slate-500">
                            No inquiries match this filter yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Create New Page Modal */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create New Page"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Create New Industry Page
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePage} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-700">Page Title</span>
                  <input
                    type="text"
                    required
                    value={newPageName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewPageName(val);
                      if (!newPageSlug) {
                        setNewPageSlug(
                          val
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, '-')
                            .replace(/^-+|-+$/g, '')
                        );
                      }
                    }}
                    placeholder="Cedar Grove Bistro"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-700">URL Slug</span>
                  <input
                    type="text"
                    required
                    value={newPageSlug}
                    onChange={(e) => setNewPageSlug(e.target.value)}
                    placeholder="cedar-grove-bistro"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-700">Industry Preset</span>
                  <select
                    value={newPageIndustry}
                    onChange={(e) => setNewPageIndustry(e.target.value as IndustryType)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  >
                    <option value="clinic">Clinic &amp; Medical</option>
                    <option value="dental">Dental &amp; Esthetic</option>
                    <option value="fitness">Fitness &amp; Pilates</option>
                    <option value="massage">Massage Studio</option>
                    <option value="spa">Thermal Spa</option>
                    <option value="salon">Hair &amp; Botanical Salon</option>
                    <option value="restaurant">Restaurant &amp; Dining</option>
                    <option value="cafe">Cafe &amp; Coffee Roastery</option>
                    <option value="bakery">Artisan Bakery</option>
                    <option value="hotels">Hotel &amp; Suites</option>
                    <option value="resort">Resort &amp; Sanctuary</option>
                    <option value="catering">Catering &amp; Food Services</option>
                    <option value="architecture">Architecture Studio</option>
                    <option value="realestate">Luxury Real Estate</option>
                    <option value="photography">Photography Studio</option>
                    <option value="custom">Custom Industry</option>
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-700">Clone Template Layout (Optional)</span>
                  <select
                    value={newTemplateSlug}
                    onChange={(e) => setNewTemplateSlug(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  >
                    <option value="">Default 10-Block Preset</option>
                    {pages.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.name} ({p.blocks.length} blocks)
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700">SEO Title</span>
                <input
                  type="text"
                  value={newSeoTitle}
                  onChange={(e) => setNewSeoTitle(e.target.value)}
                  placeholder="Optional custom meta title"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700">SEO Meta Description</span>
                <textarea
                  rows={2}
                  value={newSeoDesc}
                  onChange={(e) => setNewSeoDesc(e.target.value)}
                  placeholder="Optional search snippet description"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </label>

              {createError && (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {createError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-60"
                >
                  {creating ? 'Generating Files...' : 'Create & Generate Page'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function TrafficBarChart({ points }: { points: { date: string; views: number }[] }) {
  const maxViews = Math.max(10, ...points.map((p) => p.views));
  return (
    <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
      {points.map((pt) => {
        const pct = Math.max(8, Math.round((pt.views / maxViews) * 100));
        return (
          <div key={pt.date} className="flex flex-col items-center gap-2 h-full justify-end">
            <span className="text-xs font-medium text-slate-700 tabular-nums">{pt.views}</span>
            <div className="w-full max-w-[44px] flex-1 flex items-end bg-slate-100 rounded-md overflow-hidden">
              <div
                style={{ height: `${pct}%` }}
                className="w-full bg-slate-900 rounded-t-md transition-all duration-300"
              />
            </div>
            <span className="text-[11px] text-slate-500 tabular-nums">{pt.date.slice(5)}</span>
          </div>
        );
      })}
    </div>
  );
}
