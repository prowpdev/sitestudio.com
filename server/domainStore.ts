import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  ClientDomainRecord,
  DomainResolutionResult,
  PageDocument,
} from '../src/types/page';

export function normalizeServerHostname(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';
  let host = raw.trim().toLowerCase();
  host = host.replace(/^https?:\/\//, '');
  host = host.split('/')[0].split('?')[0].split('#')[0];
  if (host.startsWith('[')) {
    const endBracket = host.indexOf(']');
    if (endBracket !== -1) {
      host = host.slice(1, endBracket);
    }
  } else {
    host = host.split(':')[0];
  }
  if (host.startsWith('www.')) {
    host = host.slice(4);
  }
  return host.replace(/\.+$/, '');
}

export function isValidCustomDomain(raw: string): boolean {
  const normalized = normalizeServerHostname(raw);
  if (!normalized || normalized.length > 253) return false;
  if (normalized === 'localhost' || normalized === '127.0.0.1' || normalized === '::1') {
    return false;
  }
  return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(
    normalized
  );
}

export function isPlatformBuilderHost(hostname: string, extraHosts: string[] = []): boolean {
  const normalized = normalizeServerHostname(hostname);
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
  return extraHosts.some((h) => normalizeServerHostname(h) === normalized);
}

export function readDomainsFromDisk(domainsFile: string): ClientDomainRecord[] {
  if (!fs.existsSync(domainsFile)) {
    fs.writeFileSync(domainsFile, JSON.stringify([], null, 2), 'utf8');
    return [];
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(domainsFile, 'utf8'));
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (d): d is ClientDomainRecord =>
          Boolean(d && typeof d === 'object' && typeof d.domain === 'string' && typeof d.slug === 'string')
      )
      .map((d) => ({
        ...d,
        domain: normalizeServerHostname(d.domain),
        cpanelConfigured: Boolean(d.cpanelConfigured),
        isPrimary: Boolean(d.isPrimary),
      }));
  } catch {
    return [];
  }
}

export function writeDomainsToDisk(domainsFile: string, records: ClientDomainRecord[]): void {
  fs.mkdirSync(path.dirname(domainsFile), { recursive: true });
  fs.writeFileSync(domainsFile, JSON.stringify(records, null, 2), 'utf8');
}

export function getPrimaryDomainForSlug(
  domainsFile: string,
  slug: string
): ClientDomainRecord | undefined {
  const list = readDomainsFromDisk(domainsFile).filter((d) => d.slug === slug);
  return list.find((d) => d.isPrimary) || list[0];
}

export function createDomainMapping(
  domainsFile: string,
  input: {
    domain: string;
    slug: string;
    isPrimary?: boolean;
    documentRoot?: string;
  }
): ClientDomainRecord {
  const normalized = normalizeServerHostname(input.domain);
  if (!isValidCustomDomain(normalized)) {
    throw new Error('Enter a valid domain hostname such as clientdomain.com');
  }
  const existing = readDomainsFromDisk(domainsFile);
  if (existing.some((d) => d.domain === normalized)) {
    throw new Error(`Domain "${normalized}" is already registered to a page.`);
  }

  const sameSlugRecords = existing.filter((d) => d.slug === input.slug);
  const shouldBePrimary = Boolean(input.isPrimary) || sameSlugRecords.length === 0;
  const now = new Date().toISOString();

  const nextRecords = shouldBePrimary
    ? existing.map((d) =>
        d.slug === input.slug ? { ...d, isPrimary: false, updatedAt: now } : d
      )
    : [...existing];

  const record: ClientDomainRecord = {
    id: `dom-${crypto.randomBytes(5).toString('hex')}`,
    domain: normalized,
    slug: input.slug,
    isPrimary: shouldBePrimary,
    cpanelConfigured: false,
    documentRoot: input.documentRoot
      ? String(input.documentRoot).trim().slice(0, 180)
      : `/home/username/clients/${input.slug}`,
    createdAt: now,
    updatedAt: now,
  };

  nextRecords.push(record);
  writeDomainsToDisk(domainsFile, nextRecords);
  return record;
}

export function updateDomainMapping(
  domainsFile: string,
  id: string,
  patch: {
    domain?: string;
    slug?: string;
    isPrimary?: boolean;
    cpanelConfigured?: boolean;
    documentRoot?: string;
  }
): ClientDomainRecord {
  const existing = readDomainsFromDisk(domainsFile);
  const target = existing.find((d) => d.id === id);
  if (!target) {
    throw new Error('Domain mapping not found.');
  }

  let nextDomain = target.domain;
  if (typeof patch.domain === 'string') {
    const normalized = normalizeServerHostname(patch.domain);
    if (!isValidCustomDomain(normalized)) {
      throw new Error('Enter a valid domain hostname such as clientdomain.com');
    }
    if (existing.some((d) => d.domain === normalized && d.id !== id)) {
      throw new Error(`Domain "${normalized}" is already assigned to another landing page.`);
    }
    nextDomain = normalized;
  }

  const nextSlug = patch.slug || target.slug;
  const now = new Date().toISOString();
  const nextPrimary =
    typeof patch.isPrimary === 'boolean' ? patch.isPrimary : target.isPrimary;

  const updatedRecord: ClientDomainRecord = {
    ...target,
    domain: nextDomain,
    slug: nextSlug,
    isPrimary: nextPrimary,
    cpanelConfigured:
      typeof patch.cpanelConfigured === 'boolean'
        ? patch.cpanelConfigured
        : target.cpanelConfigured,
    documentRoot:
      typeof patch.documentRoot === 'string'
        ? patch.documentRoot.trim().slice(0, 180)
        : target.documentRoot,
    updatedAt: now,
  };

  let nextList = existing.map((d) => {
    if (d.id === id) return updatedRecord;
    if (nextPrimary && d.slug === nextSlug) {
      return { ...d, isPrimary: false, updatedAt: now };
    }
    return d;
  });

  // Ensure slug still has a primary domain if possible
  const slugDomains = nextList.filter((d) => d.slug === nextSlug);
  if (slugDomains.length > 0 && !slugDomains.some((d) => d.isPrimary)) {
    const firstId = slugDomains[0].id;
    nextList = nextList.map((d) => (d.id === firstId ? { ...d, isPrimary: true } : d));
    if (firstId === id) {
      updatedRecord.isPrimary = true;
    }
  }

  writeDomainsToDisk(domainsFile, nextList);
  return updatedRecord;
}

export function deleteDomainMapping(domainsFile: string, id: string): void {
  const existing = readDomainsFromDisk(domainsFile);
  const target = existing.find((d) => d.id === id);
  if (!target) {
    throw new Error('Domain mapping not found.');
  }
  let remaining = existing.filter((d) => d.id !== id);
  const siblings = remaining.filter((d) => d.slug === target.slug);
  if (siblings.length > 0 && !siblings.some((d) => d.isPrimary)) {
    const promoteId = siblings[0].id;
    remaining = remaining.map((d) =>
      d.id === promoteId ? { ...d, isPrimary: true } : d
    );
  }
  writeDomainsToDisk(domainsFile, remaining);
}

export function deleteDomainsForSlug(domainsFile: string, slug: string): void {
  const existing = readDomainsFromDisk(domainsFile);
  const next = existing.filter((d) => d.slug !== slug);
  if (next.length !== existing.length) {
    writeDomainsToDisk(domainsFile, next);
  }
}

export function resolveDomainRequest(options: {
  domainsFile: string;
  rawHost: string;
  isOverride: boolean;
  appHosts?: string[];
  readPageBySlug: (slug: string) => PageDocument | null;
}): DomainResolutionResult {
  const hostname = normalizeServerHostname(options.rawHost);
  if (!options.isOverride && isPlatformBuilderHost(hostname, options.appHosts)) {
    return {
      status: 'builder',
      hostname,
    };
  }

  const domains = readDomainsFromDisk(options.domainsFile);
  const match = domains.find((d) => d.domain === hostname);
  if (!match) {
    return {
      status: 'unknown_domain',
      hostname,
      message: `No client landing page is registered for "${hostname}".`,
    };
  }

  const page = options.readPageBySlug(match.slug);
  if (!page || !page.published) {
    return {
      status: 'unpublished',
      hostname,
      slug: match.slug,
      domainRecord: match,
      message: 'This landing page is currently unpublished or unavailable.',
    };
  }

  return {
    status: 'resolved',
    hostname,
    slug: page.slug,
    domainRecord: match,
    page,
  };
}
