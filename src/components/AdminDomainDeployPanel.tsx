import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Download,
  ExternalLink,
  FolderOpen,
  Globe,
  HardDrive,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import type { ClientDomainRecord, PageDocument } from '../types/page';

interface AdminDomainDeployPanelProps {
  pages: PageDocument[];
  domains: ClientDomainRecord[];
  authToken: string;
  initialSlug?: string;
  onDomainsUpdated: (domains: ClientDomainRecord[]) => void;
  onRefreshPages: () => Promise<void>;
  onLogout: () => void;
  onEditPage: (slug: string) => void;
}

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AdminDomainDeployPanel({
  pages,
  domains,
  authToken,
  initialSlug,
  onDomainsUpdated,
  onRefreshPages,
  onLogout,
  onEditPage,
}: AdminDomainDeployPanelProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialSlug || pages[0]?.slug || ''
  );
  const [domainInput, setDomainInput] = useState('');
  const [docRootInput, setDocRootInput] = useState('');
  const [isPrimaryInput, setIsPrimaryInput] = useState(true);
  const [addingDomain, setAddingDomain] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDomainValue, setEditDomainValue] = useState('');
  const [editDocRootValue, setEditDocRootValue] = useState('');

  const [exportingSlug, setExportingSlug] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialSlug && pages.some((p) => p.slug === initialSlug)) {
      setSelectedSlug(initialSlug);
    }
  }, [initialSlug, pages]);

  useEffect(() => {
    if (!docRootInput && selectedSlug) {
      setDocRootInput(`/home/username/clients/${selectedSlug}`);
    }
  }, [selectedSlug, docRootInput]);

  const reloadDomains = useCallback(async () => {
    const res = await fetch('/api/domains', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.status === 401) {
      onLogout();
      return;
    }
    if (res.ok) {
      onDomainsUpdated(await res.json());
    }
  }, [authToken, onDomainsUpdated, onLogout]);

  async function handleAddDomain(e: FormEvent) {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!selectedSlug || !domainInput.trim()) {
      setError('Select a landing page and enter a custom domain hostname.');
      return;
    }

    setAddingDomain(true);
    try {
      const res = await fetch('/api/domains', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          slug: selectedSlug,
          domain: domainInput.trim(),
          isPrimary: isPrimaryInput,
          documentRoot: docRootInput.trim() || `/home/username/clients/${selectedSlug}`,
        }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not register domain.');
      }
      await reloadDomains();
      setDomainInput('');
      setDocRootInput(`/home/username/clients/${selectedSlug}`);
      setNotice(
        `Registered "${data.domain}" to ${selectedSlug}. Status is Pending cPanel Setup until configured in your hosting panel.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not register domain.');
    } finally {
      setAddingDomain(false);
    }
  }

  async function handleSaveEdit(record: ClientDomainRecord) {
    setError('');
    setNotice('');
    try {
      const res = await fetch(`/api/domains/${encodeURIComponent(record.id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          domain: editDomainValue.trim(),
          documentRoot: editDocRootValue.trim(),
        }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not update domain.');
      }
      setEditingId(null);
      await reloadDomains();
      setNotice(`Updated domain mapping to "${data.domain}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Domain update failed.');
    }
  }

  async function handleToggleCpanelConfigured(record: ClientDomainRecord) {
    setError('');
    setNotice('');
    try {
      const res = await fetch(`/api/domains/${encodeURIComponent(record.id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          cpanelConfigured: !record.cpanelConfigured,
        }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Update failed.');
      }
      await reloadDomains();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Status update failed.');
    }
  }

  async function handleSetPrimary(record: ClientDomainRecord) {
    setError('');
    setNotice('');
    try {
      const res = await fetch(`/api/domains/${encodeURIComponent(record.id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ isPrimary: true }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Update failed.');
      }
      await reloadDomains();
      setNotice(`Set "${record.domain}" as canonical primary domain for /p/${record.slug}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    }
  }

  async function handleDeleteDomain(id: string, hostname: string) {
    setError('');
    setNotice('');
    try {
      const res = await fetch(`/api/domains/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Remove failed.');
      }
      await reloadDomains();
      setNotice(`Removed domain mapping "${hostname}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove domain.');
    }
  }

  async function handleExportZip(page: PageDocument, targetDomain?: string) {
    setError('');
    setNotice('');
    setExportingSlug(page.slug);
    try {
      const res = await fetch(`/api/admin/export/${encodeURIComponent(page.slug)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ domain: targetDomain || '' }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Export build failed.');
      }

      const archiveName =
        res.headers.get('X-Export-Archive-Name') || `${page.slug}-cpanel.zip`;
      const exportedDomain = res.headers.get('X-Export-Domain') || targetDomain || page.slug;
      const fileCount = res.headers.get('X-Export-File-Count') || 'all';
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = archiveName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      await onRefreshPages();
      setNotice(
        `Built & downloaded ${archiveName} (${fileCount} production files for https://${exportedDomain}/).`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setExportingSlug(null);
    }
  }

  return (
    <div className="space-y-6">
      {notice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      {/* Register Custom Domain Form */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">
              Custom Domains & cPanel Export
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Bind one or more custom domains to each landing page and generate standalone static ZIP builds for independent cPanel hosting.
            </p>
          </div>
          <div className="text-xs text-slate-500 tabular-nums shrink-0">
            <span className="font-semibold text-slate-900">{domains.length}</span> registered domains
            <span className="mx-2 text-slate-300">·</span>
            <span className="font-semibold text-slate-900">
              {pages.filter((p) => p.deployment?.status === 'exported').length}
            </span>{' '}
            exported
          </div>
        </div>

        <form
          onSubmit={handleAddDomain}
          className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end pt-2 border-t border-slate-200"
        >
          <label className="md:col-span-3 block space-y-1">
            <span className="text-xs font-medium text-slate-700">Target Landing Page</span>
            <select
              value={selectedSlug}
              onChange={(e) => {
                const next = e.target.value;
                setSelectedSlug(next);
                setDocRootInput(`/home/username/clients/${next}`);
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
            >
              {pages.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name} (/p/{p.slug})
                </option>
              ))}
            </select>
          </label>

          <label className="md:col-span-4 block space-y-1">
            <span className="text-xs font-medium text-slate-700">
              Custom Domain (normalized automatically)
            </span>
            <input
              type="text"
              required
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              placeholder="alderbrookclinic.com"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
            />
          </label>

          <label className="md:col-span-3 block space-y-1">
            <span className="text-xs font-medium text-slate-700">cPanel Document Root Hint</span>
            <input
              type="text"
              value={docRootInput}
              onChange={(e) => setDocRootInput(e.target.value)}
              placeholder="/home/username/clients/clinic"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
            />
          </label>

          <div className="md:col-span-2 flex items-center justify-end">
            <button
              type="submit"
              disabled={addingDomain}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{addingDomain ? 'Adding...' : 'Bind Domain'}</span>
            </button>
          </div>

          <label className="md:col-span-12 flex items-center gap-2 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={isPrimaryInput}
              onChange={(e) => setIsPrimaryInput(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span className="text-xs text-slate-600">
              Use as primary canonical domain for SEO tags & Apache `.htaccess` redirects
            </span>
          </label>
        </form>
      </div>

      {/* Registered Domain Mappings */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Registered Domain Mappings
            </h2>
            <p className="text-xs text-slate-500">
              Multiple domains can resolve to the same page. Confirm cPanel setup only after configuring DNS & Document Root in hosting.
            </p>
          </div>
        </div>

        {domains.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <Globe className="w-6 h-6 text-slate-300 mx-auto" />
            <p className="text-sm font-medium text-slate-700">
              No custom domains registered yet
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Register a domain above (for example <span className="font-mono">alderbrookclinic.com</span>) to associate it with a landing page, test live domain resolution, and export its cPanel package.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-5">Domain</th>
                  <th className="py-3 px-4">Target Page</th>
                  <th className="py-3 px-4">Document Root</th>
                  <th className="py-3 px-4">cPanel Host Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {domains.map((dom) => {
                  const targetPage = pages.find((p) => p.slug === dom.slug);
                  const isEditing = editingId === dom.id;
                  return (
                    <tr key={dom.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-5">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editDomainValue}
                            onChange={(e) => setEditDomainValue(e.target.value)}
                            className="px-2.5 py-1 rounded border border-slate-300 text-xs font-mono w-48"
                          />
                        ) : (
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-semibold text-slate-900">
                                {dom.domain}
                              </span>
                              {dom.isPrimary && (
                                <span className="text-[11px] font-medium text-emerald-700">
                                  · Canonical
                                </span>
                              )}
                            </div>
                            <a
                              href={`/?domain=${encodeURIComponent(dom.domain)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-900 hover:underline"
                            >
                              <span>Simulate visit</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="text-xs font-medium text-slate-900">
                          {targetPage?.name || dom.slug}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500">
                          /p/{dom.slug} · {targetPage?.published ? 'Published' : 'Draft (blocked publicly)'}
                        </p>
                      </td>

                      <td className="py-3.5 px-4">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editDocRootValue}
                            onChange={(e) => setEditDocRootValue(e.target.value)}
                            className="px-2.5 py-1 rounded border border-slate-300 text-xs font-mono w-52"
                          />
                        ) : (
                          <span className="text-xs font-mono text-slate-600">
                            {dom.documentRoot || `/home/username/clients/${dom.slug}`}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleCpanelConfigured(dom)}
                          className={`text-xs font-medium hover:underline ${
                            dom.cpanelConfigured ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {dom.cpanelConfigured
                            ? 'cPanel Verified'
                            : 'Pending cPanel Setup'}
                        </button>
                      </td>

                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleSaveEdit(dom)}
                                className="px-2.5 py-1 rounded-md bg-slate-900 text-white text-xs font-medium"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="p-1 rounded-md border border-slate-200 text-slate-500 hover:text-slate-900"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <>
                              {!dom.isPrimary && (
                                <button
                                  type="button"
                                  onClick={() => handleSetPrimary(dom)}
                                  className="px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700"
                                >
                                  Make Primary
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingId(dom.id);
                                  setEditDomainValue(dom.domain);
                                  setEditDocRootValue(
                                    dom.documentRoot || `/home/username/clients/${dom.slug}`
                                  );
                                }}
                                aria-label={`Edit ${dom.domain}`}
                                className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-slate-700"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteDomain(dom.id, dom.domain)}
                                aria-label={`Remove ${dom.domain}`}
                                className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-red-50 text-slate-400 hover:text-red-600"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Per-Page Standalone Export & Deployment Status Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">
            Standalone Production Builds & ZIP Export
          </h2>
          <p className="text-xs text-slate-500">
            Packages HTML, minified Vite JS & CSS, client-specific images, SEO metadata, custom 404.html, and Apache .htaccess into a standalone archive.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-5">Client Landing Page</th>
                <th className="py-3 px-4">Bound Domains</th>
                <th className="py-3 px-4">Build Status</th>
                <th className="py-3 px-4">Last Export</th>
                <th className="py-3 px-5 text-right">Export / Deploy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {pages.map((page) => {
                const pageDomains = domains.filter((d) => d.slug === page.slug);
                const primaryDomain =
                  pageDomains.find((d) => d.isPrimary)?.domain ||
                  pageDomains[0]?.domain;
                const status = page.deployment?.status || 'not_exported';
                const isBuilding = exportingSlug === page.slug;

                return (
                  <tr key={page.slug} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-5">
                      <button
                        type="button"
                        onClick={() => onEditPage(page.slug)}
                        className="font-semibold text-slate-900 hover:underline text-left block"
                      >
                        {page.name}
                      </button>
                      <p className="text-xs text-slate-500 font-mono">
                        /p/{page.slug} · {page.published ? 'Published' : 'Draft'}
                      </p>
                    </td>

                    <td className="py-3.5 px-4">
                      {pageDomains.length === 0 ? (
                        <span className="text-xs text-slate-400">
                          No domain bound ({page.slug}.example.com fallback)
                        </span>
                      ) : (
                        <div className="space-y-0.5">
                          {pageDomains.map((d) => (
                            <p key={d.id} className="text-xs font-mono text-slate-700">
                              {d.domain}
                              {d.isPrimary && pageDomains.length > 1 ? ' (primary)' : ''}
                            </p>
                          ))}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {status === 'exported' ? (
                        <span className="text-xs font-medium text-emerald-700">
                          Export Ready
                        </span>
                      ) : status === 'needs_rebuild' ? (
                        <span className="text-xs font-medium text-amber-700">
                          Needs Rebuild
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-slate-500">
                          Not Exported
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-xs text-slate-600 tabular-nums">
                      {page.deployment?.lastExportedAt ? (
                        <div>
                          <p>
                            {new Date(page.deployment.lastExportedAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {formatBytes(page.deployment.lastBundleSizeBytes)} ·{' '}
                            {page.deployment.lastAssetCount || 0} assets
                          </p>
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>

                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        disabled={Boolean(exportingSlug)}
                        onClick={() => handleExportZip(page, primaryDomain)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold disabled:opacity-50 whitespace-nowrap"
                      >
                        {isBuilding ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Building ZIP...</span>
                          </>
                        ) : status === 'exported' || status === 'needs_rebuild' ? (
                          <>
                            <Download className="w-3.5 h-3.5" />
                            <span>Redeploy ZIP</span>
                          </>
                        ) : (
                          <>
                            <Download className="w-3.5 h-3.5" />
                            <span>Export cPanel ZIP</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* cPanel Document Root & Apache Reference */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <FolderOpen className="w-4 h-4 text-slate-600" />
            <span>Recommended cPanel Folder Layout</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Create an isolated document root directory per client in cPanel, then extract the downloaded ZIP directly inside that client&apos;s folder.
          </p>
          <pre className="p-3.5 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono leading-relaxed overflow-x-auto">
{`/home/username/clients/
  ${selectedSlug || 'alderbrook'}/
    index.html
    404.html
    .htaccess
    page.config.json
    favicon.svg
    assets/
      standalone-*.js
      standalone-*.css
      images/*`}
          </pre>
        </div>

        <div className="lg:col-span-7 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <HardDrive className="w-4 h-4 text-slate-600" />
            <span>Included Apache & SEO Safeguards</span>
          </div>
          <ul className="text-xs text-slate-600 space-y-2 leading-relaxed list-disc pl-4">
            <li>
              <strong>Zero Builder Dependencies:</strong> Exported bundles embed client JSON configuration directly and rewrite all{' '}
              <span className="font-mono">/src/assets/</span> and <span className="font-mono">/uploads/</span> paths to relative{' '}
              <span className="font-mono">./assets/images/</span> paths.
            </li>
            <li>
              <strong>Custom Domain Canonical &amp; Open Graph SEO:</strong> Generates{' '}
              <span className="font-mono">&lt;link rel=&quot;canonical&quot;&gt;</span>,{' '}
              <span className="font-mono">og:image</span>, robots directives, and a vector favicon scoped to the client&apos;s primary domain.
            </li>
            <li>
              <strong>Apache / cPanel Ready:</strong> Bundled <span className="font-mono">.htaccess</span> enforces HTTPS, sets{' '}
              <span className="font-mono">DirectoryIndex index.html</span>, redirects <span className="font-mono">www</span> and alias domains to canonical host, enables Gzip + asset caching, and serves{' '}
              <span className="font-mono">404.html</span> for unknown routes.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
