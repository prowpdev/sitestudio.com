import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import type {
  AnalyticsSummary,
  DailyTrafficPoint,
  IndustryType,
  InquiryRecord,
  LogoMarkStyle,
  PageBlock,
  PageBrandingConfig,
  PageDocument,
  SocialPlatform,
} from './src/types/page';
import {
  DEFAULT_INDUSTRY_PAGES,
  createIndustryTemplatePage,
} from './src/data/defaultPages';
import {
  createDomainMapping,
  deleteDomainMapping,
  deleteDomainsForSlug,
  readDomainsFromDisk,
  resolveDomainRequest,
  updateDomainMapping,
} from './server/domainStore';
import { buildClientExportZip } from './server/exporter';
import {
  createSubscriptionWithGcash,
  deleteSubscriptionPlan,
  getAdminSubscriptionSummary,
  getPublicPlansAndGcash,
  lookupSubscriberRecords,
  submitRenewalGcashPayment,
  updateGcashConfig,
  updatePaymentStatus,
  updateSubscriptionRecordStatus,
  upsertSubscriptionPlan,
} from './server/subscriptionStore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const CONTENT_DIR = path.resolve(__dirname, 'content');
const PAGES_DIR = path.resolve(CONTENT_DIR, 'pages');
const DOMAINS_FILE = path.resolve(CONTENT_DIR, 'domains.json');
const SUBSCRIPTIONS_FILE = path.resolve(CONTENT_DIR, 'subscriptions.json');
const GENERATED_DIR = path.resolve(__dirname, 'src', 'pages', 'generated');
const UPLOADS_DIR = path.resolve(__dirname, 'public', 'uploads');
const ANALYTICS_FILE = path.resolve(CONTENT_DIR, 'analytics.json');
const INQUIRIES_FILE = path.resolve(CONTENT_DIR, 'inquiries.json');
const ADMIN_AUTH_FILE = path.resolve(CONTENT_DIR, 'admin-auth.json');

const SESSION_SIGNING_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

function saveValidatedReceiptImage(rawDataUrl: unknown): string | undefined {
  if (typeof rawDataUrl !== 'string' || !rawDataUrl.trim()) {
    return undefined;
  }
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(
    rawDataUrl.trim()
  );
  if (!match) {
    throw new Error('Receipt screenshot must be PNG, JPEG, or WebP.');
  }
  const mime = match[1];
  const buf = Buffer.from(match[2], 'base64');
  if (buf.length === 0 || buf.length > 2 * 1024 * 1024) {
    throw new Error('Receipt screenshot must be under 2 MB.');
  }
  const isPng = buf.slice(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isWebp =
    buf.slice(0, 4).toString('ascii') === 'RIFF' &&
    buf.slice(8, 12).toString('ascii') === 'WEBP';
  if (
    (mime === 'image/png' && !isPng) ||
    (mime === 'image/jpeg' && !isJpeg) ||
    (mime === 'image/webp' && !isWebp)
  ) {
    throw new Error('Receipt image contents do not match declared format.');
  }
  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  const receiptsDir = resolveConfinedPath(UPLOADS_DIR, 'receipts');
  fs.mkdirSync(receiptsDir, { recursive: true });
  const filename = `receipt-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
  const dest = resolveConfinedPath(receiptsDir, filename);
  fs.writeFileSync(dest, buf);
  return `/uploads/receipts/${filename}`;
}

function ensureDirectories() {
  for (const dir of [CONTENT_DIR, PAGES_DIR, GENERATED_DIR, UPLOADS_DIR]) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function isValidSlug(slug: string): boolean {
  return /^[a-z0-9-]{2,64}$/.test(slug);
}

function resolveConfinedPath(baseDir: string, filename: string): string {
  const resolved = path.resolve(baseDir, filename);
  if (!resolved.startsWith(baseDir + path.sep)) {
    throw new Error('Invalid file path');
  }
  return resolved;
}

function toPascalSlug(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function sanitizeServerUrl(raw?: string): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  if (trimmed.startsWith('./') && !trimmed.includes('..')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeHashTarget(raw: unknown, fallback = '#cta'): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('#') || trimmed.length < 2) return fallback;
  return trimmed.slice(0, 80);
}

const VALID_LOGO_STYLES: LogoMarkStyle[] = ['monogram', 'arch', 'botanical', 'grid', 'crest'];
const VALID_SOCIAL_PLATFORMS: SocialPlatform[] = [
  'instagram',
  'facebook',
  'x',
  'linkedin',
  'youtube',
  'tiktok',
  'website',
];

function sanitizeBranding(
  raw: unknown,
  existing?: PageBrandingConfig
): PageBrandingConfig | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const b = raw as Record<string, unknown>;

  const logoUrl =
    typeof b.logoUrl === 'string' ? sanitizeServerUrl(b.logoUrl) : undefined;
  const logoMarkStyle = VALID_LOGO_STYLES.includes(b.logoMarkStyle as LogoMarkStyle)
    ? (b.logoMarkStyle as LogoMarkStyle)
    : undefined;

  const navLinks = Array.isArray(b.navLinks)
    ? b.navLinks
        .slice(0, 5)
        .map((item) => {
          const rec = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
          const label = String(rec.label || '').trim().slice(0, 48);
          if (!label) return null;
          return {
            label,
            target: sanitizeHashTarget(rec.target, '#section-0'),
          };
        })
        .filter((item): item is { label: string; target: string } => item !== null)
    : undefined;

  const footerColumns = Array.isArray(b.footerColumns)
    ? b.footerColumns
        .slice(0, 3)
        .map((col) => {
          const rec = col && typeof col === 'object' ? (col as Record<string, unknown>) : {};
          const heading = String(rec.heading || '').trim().slice(0, 60);
          const links = Array.isArray(rec.links)
            ? rec.links
                .slice(0, 6)
                .map((lnk) => {
                  const lRec =
                    lnk && typeof lnk === 'object' ? (lnk as Record<string, unknown>) : {};
                  const label = String(lRec.label || '').trim().slice(0, 50);
                  if (!label) return null;
                  const rawHref = typeof lRec.href === 'string' ? lRec.href.trim() : '';
                  const href = rawHref.startsWith('#')
                    ? rawHref.slice(0, 80)
                    : sanitizeServerUrl(rawHref) || '#cta';
                  return { label, href };
                })
                .filter((lnk): lnk is { label: string; href: string } => lnk !== null)
            : [];
          if (!heading || links.length === 0) return null;
          return { heading, links };
        })
        .filter(
          (col): col is { heading: string; links: { label: string; href: string }[] } =>
            col !== null
        )
    : existing?.footerColumns;

  const socialLinks = Array.isArray(b.socialLinks)
    ? b.socialLinks
        .slice(0, 7)
        .map((item) => {
          const rec = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
          const platform = rec.platform as SocialPlatform;
          if (!VALID_SOCIAL_PLATFORMS.includes(platform)) return null;
          const url = sanitizeServerUrl(typeof rec.url === 'string' ? rec.url : '');
          if (!url) return null;
          const label =
            typeof rec.label === 'string' && rec.label.trim()
              ? rec.label.trim().slice(0, 60)
              : undefined;
          return { platform, url, ...(label ? { label } : {}) };
        })
        .filter(
          (item): item is { platform: SocialPlatform; url: string; label?: string } =>
            item !== null
        )
    : undefined;

  return {
    ...(logoUrl ? { logoUrl } : {}),
    ...(logoMarkStyle ? { logoMarkStyle } : {}),
    ...(typeof b.headerCtaLabel === 'string'
      ? { headerCtaLabel: b.headerCtaLabel.trim().slice(0, 60) }
      : {}),
    ...(typeof b.headerCtaTarget === 'string'
      ? { headerCtaTarget: sanitizeHashTarget(b.headerCtaTarget, '#cta') }
      : {}),
    ...(navLinks ? { navLinks } : {}),
    ...(typeof b.footerTagline === 'string'
      ? { footerTagline: b.footerTagline.trim().slice(0, 240) }
      : {}),
    ...(typeof b.footerAddress === 'string'
      ? { footerAddress: b.footerAddress.trim().slice(0, 200) }
      : {}),
    ...(typeof b.footerHours === 'string'
      ? { footerHours: b.footerHours.trim().slice(0, 140) }
      : {}),
    ...(typeof b.footerPhone === 'string'
      ? { footerPhone: b.footerPhone.trim().slice(0, 60) }
      : {}),
    ...(typeof b.footerEmail === 'string'
      ? { footerEmail: b.footerEmail.trim().slice(0, 140) }
      : {}),
    ...(footerColumns ? { footerColumns } : {}),
    ...(socialLinks ? { socialLinks } : {}),
  };
}

function sanitizeBlocks(blocks: unknown): PageBlock[] {
  if (!Array.isArray(blocks)) return [];
  return blocks
    .filter((b): b is Record<string, unknown> => Boolean(b && typeof b === 'object'))
    .map((b, idx): PageBlock | null => {
      const id =
        typeof b.id === 'string' && b.id.trim()
          ? b.id.trim().slice(0, 64)
          : `block-${idx + 1}`;
      switch (b.type) {
        case 'heading':
          return {
            id,
            type: 'heading',
            eyebrow: String(b.eyebrow || '').slice(0, 140),
            title: String(b.title || 'Untitled Heading').slice(0, 220),
            subtitle: String(b.subtitle || '').slice(0, 500),
            ctaLabel: String(b.ctaLabel || '').slice(0, 60),
            ctaTarget:
              typeof b.ctaTarget === 'string' && b.ctaTarget.startsWith('#')
                ? b.ctaTarget.slice(0, 80)
                : '#cta',
            imageUrl: sanitizeServerUrl(typeof b.imageUrl === 'string' ? b.imageUrl : ''),
            imageAlt: String(b.imageAlt || '').slice(0, 200),
            alignment:
              b.alignment === 'center' || b.alignment === 'editorial'
                ? b.alignment
                : 'split',
          };
        case 'text':
          return {
            id,
            type: 'text',
            heading: String(b.heading || 'Section Heading').slice(0, 180),
            body: String(b.body || '').slice(0, 4000),
            highlights: Array.isArray(b.highlights)
              ? b.highlights.slice(0, 6).map((h: Record<string, unknown>) => ({
                  label: String(h?.label || '').slice(0, 60),
                  value: String(h?.value || '').slice(0, 40),
                  detail: String(h?.detail || '').slice(0, 160),
                }))
              : [],
          };
        case 'image':
          return {
            id,
            type: 'image',
            url: sanitizeServerUrl(typeof b.url === 'string' ? b.url : ''),
            alt: String(b.alt || '').slice(0, 200),
            caption: String(b.caption || '').slice(0, 300),
            aspect:
              b.aspect === '4:3' || b.aspect === '21:9' ? b.aspect : '16:9',
          };
        case 'gallery':
          return {
            id,
            type: 'gallery',
            title: String(b.title || 'Gallery').slice(0, 180),
            subtitle: String(b.subtitle || '').slice(0, 350),
            layout:
              b.layout === 'bento' || b.layout === 'strip' ? b.layout : 'grid',
            items: Array.isArray(b.items)
              ? b.items.slice(0, 12).map((item: Record<string, unknown>, i: number) => ({
                  id:
                    typeof item?.id === 'string' && item.id
                      ? item.id.slice(0, 64)
                      : `${id}-item-${i + 1}`,
                  url: sanitizeServerUrl(typeof item?.url === 'string' ? item.url : ''),
                  alt: String(item?.alt || '').slice(0, 200),
                  caption: String(item?.caption || '').slice(0, 200),
                  tag: String(item?.tag || '').slice(0, 60),
                }))
              : [],
          };
        case 'heroSlider':
          return {
            id,
            type: 'heroSlider',
            slides: Array.isArray(b.slides)
              ? b.slides.slice(0, 8).map((s: Record<string, unknown>, i: number) => ({
                  id:
                    typeof s?.id === 'string' && s.id
                      ? s.id.slice(0, 64)
                      : `${id}-hs-${i + 1}`,
                  eyebrow: String(s?.eyebrow || '').slice(0, 140),
                  title: String(s?.title || 'Slide Title').slice(0, 220),
                  subtitle: String(s?.subtitle || '').slice(0, 500),
                  ctaLabel: String(s?.ctaLabel || '').slice(0, 60),
                  ctaTarget:
                    typeof s?.ctaTarget === 'string' && s.ctaTarget.startsWith('#')
                      ? s.ctaTarget.slice(0, 80)
                      : '#cta',
                  imageUrl: sanitizeServerUrl(
                    typeof s?.imageUrl === 'string' ? s.imageUrl : ''
                  ),
                  imageAlt: String(s?.imageAlt || '').slice(0, 200),
                }))
              : [],
          };
        case 'masonryGallery':
          return {
            id,
            type: 'masonryGallery',
            title: String(b.title || 'Masonry Gallery').slice(0, 180),
            subtitle: String(b.subtitle || '').slice(0, 350),
            items: Array.isArray(b.items)
              ? b.items.slice(0, 16).map((item: Record<string, unknown>, i: number) => ({
                  id:
                    typeof item?.id === 'string' && item.id
                      ? item.id.slice(0, 64)
                      : `${id}-ms-${i + 1}`,
                  url: sanitizeServerUrl(typeof item?.url === 'string' ? item.url : ''),
                  alt: String(item?.alt || '').slice(0, 200),
                  caption: String(item?.caption || '').slice(0, 200),
                  tag: String(item?.tag || '').slice(0, 60),
                  aspect:
                    item?.aspect === 'portrait' || item?.aspect === 'square'
                      ? item.aspect
                      : 'landscape',
                }))
              : [],
          };
        case 'imageSlider':
          return {
            id,
            type: 'imageSlider',
            title: String(b.title || 'Image Slider').slice(0, 180),
            subtitle: String(b.subtitle || '').slice(0, 350),
            slides: Array.isArray(b.slides)
              ? b.slides.slice(0, 12).map((s: Record<string, unknown>, i: number) => ({
                  id:
                    typeof s?.id === 'string' && s.id
                      ? s.id.slice(0, 64)
                      : `${id}-is-${i + 1}`,
                  url: sanitizeServerUrl(typeof s?.url === 'string' ? s.url : ''),
                  alt: String(s?.alt || '').slice(0, 200),
                  caption: String(s?.caption || '').slice(0, 200),
                  tag: String(s?.tag || '').slice(0, 60),
                }))
              : [],
          };
        case 'googleTestimonials':
          return {
            id,
            type: 'googleTestimonials',
            title: String(b.title || 'Google Reviews').slice(0, 180),
            subtitle: String(b.subtitle || '').slice(0, 350),
            businessName: String(b.businessName || 'Verified Business').slice(0, 120),
            overallRating: Math.min(5, Math.max(1, Number(b.overallRating) || 4.9)),
            reviewCount: Math.max(1, Math.round(Number(b.reviewCount) || 1)),
            items: Array.isArray(b.items)
              ? b.items.slice(0, 12).map((r: Record<string, unknown>, i: number) => ({
                  id:
                    typeof r?.id === 'string' && r.id
                      ? r.id.slice(0, 64)
                      : `${id}-rv-${i + 1}`,
                  author: String(r?.author || 'Verified Guest').slice(0, 80),
                  role: String(r?.role || '').slice(0, 100),
                  rating: Math.min(5, Math.max(1, Math.round(Number(r?.rating) || 5))),
                  dateLabel: String(r?.dateLabel || '').slice(0, 40),
                  quote: String(r?.quote || '').slice(0, 600),
                }))
              : [],
          };
        case 'cardsSlider':
          return {
            id,
            type: 'cardsSlider',
            title: String(b.title || 'Featured Offerings').slice(0, 180),
            subtitle: String(b.subtitle || '').slice(0, 350),
            cards: Array.isArray(b.cards)
              ? b.cards.slice(0, 12).map((c: Record<string, unknown>, i: number) => ({
                  id:
                    typeof c?.id === 'string' && c.id
                      ? c.id.slice(0, 64)
                      : `${id}-cd-${i + 1}`,
                  kicker: String(c?.kicker || '').slice(0, 80),
                  title: String(c?.title || 'Card Title').slice(0, 160),
                  description: String(c?.description || '').slice(0, 400),
                  meta: String(c?.meta || '').slice(0, 60),
                  imageUrl: sanitizeServerUrl(
                    typeof c?.imageUrl === 'string' ? c.imageUrl : ''
                  ),
                  imageAlt: String(c?.imageAlt || '').slice(0, 200),
                  ctaLabel: String(c?.ctaLabel || '').slice(0, 60),
                  ctaTarget:
                    typeof c?.ctaTarget === 'string' && c.ctaTarget.startsWith('#')
                      ? c.ctaTarget.slice(0, 80)
                      : '#cta',
                }))
              : [],
          };
        case 'media':
          return {
            id,
            type: 'media',
            title: String(b.title || 'Media Showcase').slice(0, 180),
            description: String(b.description || '').slice(0, 400),
            mediaType: b.mediaType === 'video' ? 'video' : 'tour',
            embedUrl: sanitizeServerUrl(typeof b.embedUrl === 'string' ? b.embedUrl : ''),
            posterUrl: sanitizeServerUrl(typeof b.posterUrl === 'string' ? b.posterUrl : ''),
            durationLabel: String(b.durationLabel || '').slice(0, 60),
          };
        case 'cta':
          return {
            id,
            type: 'cta',
            title: String(b.title || 'Inquire Now').slice(0, 180),
            description: String(b.description || '').slice(0, 500),
            buttonLabel: String(b.buttonLabel || 'Submit Request').slice(0, 60),
            inquiryLabel: String(b.inquiryLabel || 'Preferred Date & Details').slice(0, 120),
          };
        case 'promoBanner':
          return {
            id,
            type: 'promoBanner',
            eyebrow: String(b.eyebrow || '').slice(0, 100),
            title: String(b.title || 'Seasonal Offer').slice(0, 200),
            description: String(b.description || '').slice(0, 400),
            ...(typeof b.offerCode === 'string' && b.offerCode.trim()
              ? { offerCode: b.offerCode.trim().slice(0, 40) }
              : {}),
            ...(typeof b.validUntil === 'string' && b.validUntil.trim()
              ? { validUntil: b.validUntil.trim().slice(0, 80) }
              : {}),
            ctaLabel: String(b.ctaLabel || 'Claim Offer').slice(0, 60),
            ctaTarget: sanitizeHashTarget(b.ctaTarget, '#cta'),
            ...(typeof b.imageUrl === 'string' && sanitizeServerUrl(b.imageUrl)
              ? { imageUrl: sanitizeServerUrl(b.imageUrl) }
              : {}),
            ...(typeof b.imageAlt === 'string' && b.imageAlt.trim()
              ? { imageAlt: b.imageAlt.trim().slice(0, 200) }
              : {}),
            variant:
              b.variant === 'split' || b.variant === 'minimal' ? b.variant : 'accent',
          };
        case 'ctaBanner':
          return {
            id,
            type: 'ctaBanner',
            eyebrow: String(b.eyebrow || '').slice(0, 100),
            title: String(b.title || 'Ready to Reserve?').slice(0, 200),
            description: String(b.description || '').slice(0, 450),
            primaryLabel: String(b.primaryLabel || 'Get Started').slice(0, 60),
            primaryTarget: sanitizeHashTarget(b.primaryTarget, '#cta'),
            ...(typeof b.secondaryLabel === 'string' && b.secondaryLabel.trim()
              ? { secondaryLabel: b.secondaryLabel.trim().slice(0, 60) }
              : {}),
            ...(typeof b.secondaryTarget === 'string' && b.secondaryTarget.trim()
              ? { secondaryTarget: sanitizeHashTarget(b.secondaryTarget, '#section-0') }
              : {}),
            highlights: Array.isArray(b.highlights)
              ? b.highlights
                  .slice(0, 6)
                  .map((h) => String(h || '').trim().slice(0, 80))
                  .filter(Boolean)
              : [],
            layout: b.layout === 'split' ? 'split' : 'centered',
          };
        case 'productCards':
          return {
            id,
            type: 'productCards',
            title: String(b.title || 'Curated Offerings').slice(0, 180),
            subtitle: String(b.subtitle || '').slice(0, 350),
            columns: b.columns === 2 ? 2 : 3,
            items: Array.isArray(b.items)
              ? b.items.slice(0, 12).map((item: Record<string, unknown>, i: number) => ({
                  id:
                    typeof item?.id === 'string' && item.id
                      ? item.id.slice(0, 64)
                      : `${id}-prd-${i + 1}`,
                  category: String(item?.category || '').slice(0, 80),
                  title: String(item?.title || 'Product Item').slice(0, 160),
                  description: String(item?.description || '').slice(0, 350),
                  price: String(item?.price || '$0').slice(0, 40),
                  ...(typeof item?.compareAtPrice === 'string' && item.compareAtPrice.trim()
                    ? { compareAtPrice: item.compareAtPrice.trim().slice(0, 40) }
                    : {}),
                  ...(typeof item?.badge === 'string' && item.badge.trim()
                    ? { badge: item.badge.trim().slice(0, 40) }
                    : {}),
                  imageUrl: sanitizeServerUrl(
                    typeof item?.imageUrl === 'string' ? item.imageUrl : ''
                  ),
                  imageAlt: String(item?.imageAlt || '').slice(0, 200),
                  ctaLabel: String(item?.ctaLabel || 'Select').slice(0, 60),
                  ctaTarget: sanitizeHashTarget(item?.ctaTarget, '#cta'),
                }))
              : [],
          };
        case 'pricingTiers':
          return {
            id,
            type: 'pricingTiers',
            title: String(b.title || 'Pricing & Memberships').slice(0, 180),
            subtitle: String(b.subtitle || '').slice(0, 350),
            ...(typeof b.billingNote === 'string' && b.billingNote.trim()
              ? { billingNote: b.billingNote.trim().slice(0, 100) }
              : {}),
            tiers: Array.isArray(b.tiers)
              ? b.tiers.slice(0, 6).map((t: Record<string, unknown>, i: number) => ({
                  id:
                    typeof t?.id === 'string' && t.id
                      ? t.id.slice(0, 64)
                      : `${id}-tr-${i + 1}`,
                  name: String(t?.name || `Tier ${i + 1}`).slice(0, 120),
                  tagline: String(t?.tagline || '').slice(0, 350),
                  price: String(t?.price || '$0').slice(0, 40),
                  cadence: String(t?.cadence || '').slice(0, 60),
                  features: Array.isArray(t?.features)
                    ? t.features
                        .slice(0, 12)
                        .map((f) => String(f || '').trim().slice(0, 160))
                        .filter(Boolean)
                    : [],
                  featured: Boolean(t?.featured),
                  ...(typeof t?.badge === 'string' && t.badge.trim()
                    ? { badge: t.badge.trim().slice(0, 40) }
                    : {}),
                  ctaLabel: String(t?.ctaLabel || 'Select Tier').slice(0, 60),
                  ctaTarget: sanitizeHashTarget(t?.ctaTarget, '#cta'),
                }))
              : [],
          };
        case 'faqAccordion':
          return {
            id,
            type: 'faqAccordion',
            ...(typeof b.eyebrow === 'string' && b.eyebrow.trim()
              ? { eyebrow: b.eyebrow.trim().slice(0, 100) }
              : {}),
            title: String(b.title || 'Frequently Asked Questions').slice(0, 180),
            subtitle: String(b.subtitle || '').slice(0, 350),
            ...(typeof b.ctaLabel === 'string' && b.ctaLabel.trim()
              ? { ctaLabel: b.ctaLabel.trim().slice(0, 60) }
              : {}),
            ...(typeof b.ctaTarget === 'string' && b.ctaTarget.trim()
              ? { ctaTarget: sanitizeHashTarget(b.ctaTarget, '#cta') }
              : {}),
            items: Array.isArray(b.items)
              ? b.items.slice(0, 20).map((q: Record<string, unknown>, i: number) => ({
                  id:
                    typeof q?.id === 'string' && q.id
                      ? q.id.slice(0, 64)
                      : `${id}-fq-${i + 1}`,
                  ...(typeof q?.category === 'string' && q.category.trim()
                    ? { category: q.category.trim().slice(0, 60) }
                    : {}),
                  question: String(q?.question || 'Question?').slice(0, 220),
                  answer: String(q?.answer || '').slice(0, 900),
                }))
              : [],
          };
        case 'timelineSteps':
          return {
            id,
            type: 'timelineSteps',
            ...(typeof b.eyebrow === 'string' && b.eyebrow.trim()
              ? { eyebrow: b.eyebrow.trim().slice(0, 100) }
              : {}),
            title: String(b.title || 'How It Works').slice(0, 180),
            subtitle: String(b.subtitle || '').slice(0, 350),
            layout: b.layout === 'vertical' ? 'vertical' : 'horizontal',
            steps: Array.isArray(b.steps)
              ? b.steps.slice(0, 10).map((s: Record<string, unknown>, i: number) => ({
                  id:
                    typeof s?.id === 'string' && s.id
                      ? s.id.slice(0, 64)
                      : `${id}-st-${i + 1}`,
                  stepNumber: String(s?.stepNumber || String(i + 1).padStart(2, '0')).slice(0, 20),
                  title: String(s?.title || `Step ${i + 1}`).slice(0, 140),
                  duration: String(s?.duration || '').slice(0, 60),
                  description: String(s?.description || '').slice(0, 400),
                  ...(typeof s?.deliverable === 'string' && s.deliverable.trim()
                    ? { deliverable: s.deliverable.trim().slice(0, 120) }
                    : {}),
                }))
              : [],
          };
        case 'tabbedShowcase':
          return {
            id,
            type: 'tabbedShowcase',
            ...(typeof b.eyebrow === 'string' && b.eyebrow.trim()
              ? { eyebrow: b.eyebrow.trim().slice(0, 100) }
              : {}),
            title: String(b.title || 'Menu & Directory').slice(0, 180),
            subtitle: String(b.subtitle || '').slice(0, 350),
            tabs: Array.isArray(b.tabs)
              ? b.tabs.slice(0, 8).map((tb: Record<string, unknown>, ti: number) => ({
                  id:
                    typeof tb?.id === 'string' && tb.id
                      ? tb.id.slice(0, 64)
                      : `${id}-tb-${ti + 1}`,
                  label: String(tb?.label || `Category ${ti + 1}`).slice(0, 60),
                  summary: String(tb?.summary || '').slice(0, 300),
                  items: Array.isArray(tb?.items)
                    ? tb.items.slice(0, 20).map((en: Record<string, unknown>, ei: number) => ({
                        id:
                          typeof en?.id === 'string' && en.id
                            ? en.id.slice(0, 64)
                            : `${id}-en-${ti + 1}-${ei + 1}`,
                        title: String(en?.title || 'Item').slice(0, 140),
                        detail: String(en?.detail || '').slice(0, 300),
                        meta: String(en?.meta || '').slice(0, 60),
                        ...(typeof en?.badge === 'string' && en.badge.trim()
                          ? { badge: en.badge.trim().slice(0, 60) }
                          : {}),
                      }))
                    : [],
                }))
              : [],
          };
        default:
          return null;
      }
    })
    .filter((b): b is PageBlock => b !== null);
}

function writePageFilesToDisk(page: PageDocument): {
  blocksFile: string;
  rendererFile?: string;
} {
  if (!isValidSlug(page.slug)) {
    throw new Error('Invalid slug');
  }
  const blocksFilename = `${page.slug}.blocks.json`;
  const blocksPath = resolveConfinedPath(PAGES_DIR, blocksFilename);
  const legacyRendererFilename = `${toPascalSlug(page.slug)}Page.tsx`;
  const legacyRendererPath = resolveConfinedPath(GENERATED_DIR, legacyRendererFilename);
  const hasLegacyRenderer = fs.existsSync(legacyRendererPath);

  const generatedFiles = {
    blocksFile: `content/pages/${blocksFilename}`,
    ...(hasLegacyRenderer
      ? { rendererFile: `src/pages/generated/${legacyRendererFilename}` }
      : {}),
  };

  const payload: PageDocument = {
    ...page,
    generatedFiles,
  };

  fs.writeFileSync(blocksPath, JSON.stringify(payload, null, 2), 'utf8');
  return generatedFiles;
}

function readSinglePageFromDisk(slug: string): PageDocument | null {
  if (!isValidSlug(slug)) return null;
  const filePath = resolveConfinedPath(PAGES_DIR, `${slug}.blocks.json`);
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as PageDocument;
  } catch {
    return null;
  }
}

function readAllPagesFromDisk(): PageDocument[] {
  ensureDirectories();
  const files = fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith('.blocks.json'));
  const loaded: PageDocument[] = [];
  for (const file of files) {
    try {
      const fullPath = resolveConfinedPath(PAGES_DIR, file);
      const parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8')) as PageDocument;
      if (parsed && isValidSlug(parsed.slug)) {
        loaded.push(parsed);
      }
    } catch {
      // ignore malformed JSON
    }
  }
  const order = [
    'clinic',
    'restaurant',
    'hotels',
    'resort',
    'catering',
    'massage',
    'spa',
    'cafe',
    'salon',
    'architecture',
    'fitness',
    'dental',
    'bakery',
    'realestate',
    'photography',
  ];
  return loaded.sort((a, b) => {
    const ia = order.indexOf(a.slug);
    const ib = order.indexOf(b.slug);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.createdAt.localeCompare(b.createdAt);
  });
}

interface StoredAnalytics {
  pageStats: Record<
    string,
    {
      views: number;
      desktopViews: number;
      mobileViews: number;
      inquiries: number;
    }
  >;
  dailyTrend: DailyTrafficPoint[];
}

function getLast7DateKeys(): string[] {
  const keys: string[] = [];
  const base = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(base);
    d.setDate(base.getDate() - i);
    keys.push(d.toISOString().slice(0, 10));
  }
  return keys;
}

function readAnalytics(): StoredAnalytics {
  const defaultStats: StoredAnalytics['pageStats'] = {
    clinic: { views: 412, desktopViews: 268, mobileViews: 144, inquiries: 29 },
    restaurant: { views: 538, desktopViews: 284, mobileViews: 254, inquiries: 41 },
    hotels: { views: 365, desktopViews: 245, mobileViews: 120, inquiries: 22 },
    resort: { views: 489, desktopViews: 291, mobileViews: 198, inquiries: 34 },
    catering: { views: 274, desktopViews: 196, mobileViews: 78, inquiries: 19 },
    massage: { views: 318, desktopViews: 162, mobileViews: 156, inquiries: 26 },
    spa: { views: 404, desktopViews: 218, mobileViews: 186, inquiries: 31 },
    cafe: { views: 462, desktopViews: 194, mobileViews: 268, inquiries: 23 },
    salon: { views: 295, desktopViews: 140, mobileViews: 155, inquiries: 21 },
    architecture: { views: 342, desktopViews: 248, mobileViews: 94, inquiries: 18 },
    fitness: { views: 488, desktopViews: 190, mobileViews: 298, inquiries: 37 },
    dental: { views: 391, desktopViews: 232, mobileViews: 159, inquiries: 32 },
    bakery: { views: 524, desktopViews: 210, mobileViews: 314, inquiries: 28 },
    realestate: { views: 312, desktopViews: 226, mobileViews: 86, inquiries: 16 },
    photography: { views: 289, desktopViews: 184, mobileViews: 105, inquiries: 24 },
  };

  if (fs.existsSync(ANALYTICS_FILE)) {
    try {
      const existing = JSON.parse(fs.readFileSync(ANALYTICS_FILE, 'utf8')) as StoredAnalytics;
      let changed = false;
      for (const [slug, stat] of Object.entries(defaultStats)) {
        if (!existing.pageStats[slug]) {
          existing.pageStats[slug] = stat;
          changed = true;
        }
      }
      if (changed) {
        writeAnalytics(existing);
      }
      return existing;
    } catch {
      // recreate clean structure below
    }
  }
  const dates = getLast7DateKeys();
  const initial: StoredAnalytics = {
    pageStats: defaultStats,
    dailyTrend: dates.map((date, idx) => ({
      date,
      views: 310 + idx * 28,
      inquiries: 21 + (idx % 4) * 4,
    })),
  };
  fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(initial, null, 2), 'utf8');
  return initial;
}

function writeAnalytics(data: StoredAnalytics) {
  fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function readInquiries(): InquiryRecord[] {
  if (!fs.existsSync(INQUIRIES_FILE)) {
    const seed: InquiryRecord[] = [
      {
        id: 'inq-1',
        slug: 'clinic',
        pageName: 'Alderbrook Clinic',
        name: 'Claire Bennett',
        email: 'claire.bennett@example.com',
        phone: '(206) 555-0148',
        detail: 'Executive Physical · Dec 14 morning',
        message: 'Looking to schedule comprehensive blood chemistry and consultation.',
        createdAt: new Date(Date.now() - 86400_000 * 2).toISOString(),
      },
      {
        id: 'inq-2',
        slug: 'catering',
        pageName: 'Tablecraft Culinary',
        name: 'Marcus Reid',
        email: 'm.reid@example.com',
        phone: '(415) 555-0192',
        detail: '140 Guests · Plated Winter Gala',
        message: 'Need vegetarian and gluten-free tasting menu options for conservatory reception.',
        createdAt: new Date(Date.now() - 86400_000).toISOString(),
      },
    ];
    fs.writeFileSync(INQUIRIES_FILE, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  try {
    return JSON.parse(fs.readFileSync(INQUIRIES_FILE, 'utf8')) as InquiryRecord[];
  } catch {
    return [];
  }
}

function seedInitialPages() {
  ensureDirectories();
  // Seed missing default industry pages or upgrade untouched v1 seed files to include modern blocks
  for (const page of DEFAULT_INDUSTRY_PAGES) {
    const blocksPath = resolveConfinedPath(PAGES_DIR, `${page.slug}.blocks.json`);
    if (!fs.existsSync(blocksPath)) {
      writePageFilesToDisk(page);
    } else {
      try {
        const existing = JSON.parse(fs.readFileSync(blocksPath, 'utf8')) as PageDocument;
        if (
          existing.updatedAt === '2026-11-30T08:00:00.000Z' ||
          existing.updatedAt === '2026-11-30T14:25:00.000Z' ||
          existing.updatedAt === '2026-11-30T19:30:00.000Z'
        ) {
          writePageFilesToDisk(page);
        }
      } catch {
        writePageFilesToDisk(page);
      }
    }
  }
  readDomainsFromDisk(DOMAINS_FILE);
  readAnalytics();
  readInquiries();
}

function getAdminAuthMode(): 'env' | 'claimed' | 'unclaimed' {
  if (process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0) {
    return 'env';
  }
  if (fs.existsSync(ADMIN_AUTH_FILE)) {
    return 'claimed';
  }
  return 'unclaimed';
}

function hashPasscode(passcode: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasscode(passcode: string): boolean {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass) {
    const a = crypto.createHash('sha256').update(passcode).digest();
    const b = crypto.createHash('sha256').update(envPass).digest();
    return crypto.timingSafeEqual(a, b);
  }
  if (!fs.existsSync(ADMIN_AUTH_FILE)) return false;
  try {
    const stored = JSON.parse(fs.readFileSync(ADMIN_AUTH_FILE, 'utf8')) as {
      salt: string;
      hash: string;
    };
    const derived = crypto.scryptSync(passcode, stored.salt, 64);
    const expected = Buffer.from(stored.hash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function createSignedToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + 12 * 60 * 60 * 1000;
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: expiresAt, jti: crypto.randomUUID() })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(payload)
    .digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifySignedToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = auth.slice(7).trim();
  if (!verifySignedToken(token)) {
    res.status(401).json({ error: 'Session expired or invalid' });
    return;
  }
  next();
}

async function startServer() {
  seedInitialPages();

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '6mb' }));
  app.use('/uploads', express.static(UPLOADS_DIR));

  // Admin auth status & login
  app.get('/api/admin/status', (_req, res) => {
    res.json({ mode: getAdminAuthMode() });
  });

  app.post('/api/admin/claim', (req, res) => {
    if (getAdminAuthMode() !== 'unclaimed') {
      res.status(409).json({ error: 'Admin passcode is already configured.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (passcode.length < 6 || passcode.length > 128) {
      res.status(400).json({ error: 'Passcode must be between 6 and 128 characters.' });
      return;
    }
    const record = hashPasscode(passcode);
    try {
      fs.writeFileSync(ADMIN_AUTH_FILE, JSON.stringify(record), {
        encoding: 'utf8',
        flag: 'wx',
        mode: 0o600,
      });
    } catch {
      res.status(409).json({ error: 'Admin passcode already claimed.' });
      return;
    }
    res.json(createSignedToken());
  });

  app.post('/api/admin/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (!passcode || !verifyPasscode(passcode)) {
      res.status(401).json({ error: 'Invalid passcode.' });
      return;
    }
    res.json(createSignedToken());
  });

  // Domain resolution endpoint (public)
  app.get('/api/resolve-domain', (req, res) => {
    const overrideQuery = typeof req.query.host === 'string' ? req.query.host : '';
    const isOverride = Boolean(overrideQuery);
    const headerHost =
      String(req.headers['x-forwarded-host'] || req.headers.host || req.hostname || '');

    const appHosts: string[] = [];
    if (process.env.APP_URL) {
      try {
        appHosts.push(new URL(process.env.APP_URL).hostname);
      } catch {
        // ignore invalid APP_URL
      }
    }

    const resolution = resolveDomainRequest({
      domainsFile: DOMAINS_FILE,
      rawHost: overrideQuery || headerHost,
      isOverride,
      appHosts,
      readPageBySlug: readSinglePageFromDisk,
    });

    if (resolution.status === 'unknown_domain' || resolution.status === 'unpublished') {
      res.status(404).json(resolution);
      return;
    }

    res.json(resolution);
  });

  // Public pages endpoints
  app.get('/api/pages', (_req, res) => {
    res.json(readAllPagesFromDisk());
  });

  app.get('/api/pages/:slug', (req, res) => {
    const slug = String(req.params.slug || '').toLowerCase();
    if (!isValidSlug(slug)) {
      res.status(400).json({ error: 'Invalid page slug.' });
      return;
    }
    const page = readSinglePageFromDisk(slug);
    if (!page) {
      res.status(404).json({ error: 'Page not found.' });
      return;
    }
    res.json(page);
  });

  // Protected page creation, update, deletion, and file inspection
  app.post('/api/pages', requireAdmin, (req, res) => {
    const rawName = String(req.body?.name || '').trim();
    const rawSlug = String(req.body?.slug || '')
      .trim()
      .toLowerCase();
    const industry = (req.body?.industry || 'custom') as IndustryType;
    const validIndustries: IndustryType[] = [
      'clinic',
      'restaurant',
      'hotels',
      'resort',
      'catering',
      'massage',
      'spa',
      'cafe',
      'salon',
      'architecture',
      'fitness',
      'dental',
      'bakery',
      'realestate',
      'photography',
      'custom',
    ];

    if (!rawName || rawName.length > 80) {
      res.status(400).json({ error: 'Page title must be 1–80 characters.' });
      return;
    }
    if (!isValidSlug(rawSlug)) {
      res.status(400).json({
        error: 'Slug must contain 2–64 lowercase letters, numbers, or hyphens.',
      });
      return;
    }

    const filePath = resolveConfinedPath(PAGES_DIR, `${rawSlug}.blocks.json`);
    if (fs.existsSync(filePath)) {
      res.status(409).json({ error: `A page with slug "/p/${rawSlug}" already exists.` });
      return;
    }

    const requestedTemplateSlug =
      typeof req.body?.templateSlug === 'string' ? req.body.templateSlug.trim().toLowerCase() : '';
    const sourceTemplate =
      requestedTemplateSlug && isValidSlug(requestedTemplateSlug)
        ? readSinglePageFromDisk(requestedTemplateSlug)
        : null;

    const resolvedIndustry = validIndustries.includes(industry) ? industry : 'custom';
    const basePage = createIndustryTemplatePage({
      name: rawName,
      slug: rawSlug,
      industry: resolvedIndustry,
      seoTitle: typeof req.body?.seoTitle === 'string' ? req.body.seoTitle : undefined,
      seoDescription:
        typeof req.body?.seoDescription === 'string' ? req.body.seoDescription : undefined,
    });

    const templatePage: PageDocument = sourceTemplate
      ? {
          ...basePage,
          tagline: sourceTemplate.tagline,
          theme: structuredClone(sourceTemplate.theme),
          branding: sourceTemplate.branding
            ? {
                ...structuredClone(sourceTemplate.branding),
                footerEmail: `hello@${rawSlug}.example.com`,
              }
            : basePage.branding,
          blocks: structuredClone(sourceTemplate.blocks),
        }
      : basePage;

    templatePage.deployment = { status: 'not_exported' };

    const generatedFiles = writePageFilesToDisk(templatePage);
    res.status(201).json({ ...templatePage, generatedFiles });
  });

  app.put('/api/pages/:slug', requireAdmin, (req, res) => {
    const slug = String(req.params.slug || '').toLowerCase();
    if (!isValidSlug(slug)) {
      res.status(400).json({ error: 'Invalid page slug.' });
      return;
    }
    const existing = readSinglePageFromDisk(slug);
    if (!existing) {
      res.status(404).json({ error: 'Page not found.' });
      return;
    }
    const body = req.body || {};
    const nextDeployment =
      existing.deployment?.status === 'exported'
        ? { ...existing.deployment, status: 'needs_rebuild' as const }
        : existing.deployment;

    const updated: PageDocument = {
      ...existing,
      name: String(body.name || existing.name).slice(0, 80),
      industry: body.industry || existing.industry,
      tagline: String(body.tagline ?? existing.tagline).slice(0, 200),
      published: typeof body.published === 'boolean' ? body.published : existing.published,
      contactEmail:
        typeof body.contactEmail === 'string'
          ? body.contactEmail.trim().slice(0, 140)
          : existing.contactEmail,
      inquiryWebhookUrl:
        typeof body.inquiryWebhookUrl === 'string'
          ? sanitizeServerUrl(body.inquiryWebhookUrl)
          : existing.inquiryWebhookUrl,
      theme: {
        palette: body.theme?.palette || existing.theme.palette,
        displayFont:
          body.theme?.displayFont === 'serif' ? 'serif' : 'sans',
      },
      seo: {
        title: String(body.seo?.title ?? existing.seo.title).slice(0, 140),
        description: String(body.seo?.description ?? existing.seo.description).slice(0, 320),
        keywords: String(body.seo?.keywords ?? existing.seo.keywords).slice(0, 240),
        ogTitle: String(body.seo?.ogTitle ?? existing.seo.ogTitle).slice(0, 140),
        ogDescription: String(body.seo?.ogDescription ?? existing.seo.ogDescription).slice(0, 320),
        ogImage: sanitizeServerUrl(
          typeof body.seo?.ogImage === 'string' ? body.seo.ogImage : existing.seo.ogImage
        ),
        faviconUrl: sanitizeServerUrl(
          typeof body.seo?.faviconUrl === 'string'
            ? body.seo.faviconUrl
            : existing.seo.faviconUrl
        ),
        canonicalSlug: String(body.seo?.canonicalSlug ?? existing.seo.canonicalSlug)
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, ''),
        noIndex: Boolean(body.seo?.noIndex),
      },
      branding:
        'branding' in body
          ? sanitizeBranding(body.branding, existing.branding)
          : existing.branding,
      blocks: sanitizeBlocks(body.blocks),
      deployment: nextDeployment,
      updatedAt: new Date().toISOString(),
    };

    const generatedFiles = writePageFilesToDisk(updated);
    res.json({ ...updated, generatedFiles });
  });

  app.delete('/api/pages/:slug', requireAdmin, (req, res) => {
    const slug = String(req.params.slug || '').toLowerCase();
    if (!isValidSlug(slug)) {
      res.status(400).json({ error: 'Invalid slug.' });
      return;
    }
    const all = readAllPagesFromDisk();
    if (all.length <= 1) {
      res.status(400).json({ error: 'Cannot delete the last remaining page.' });
      return;
    }
    const blocksPath = resolveConfinedPath(PAGES_DIR, `${slug}.blocks.json`);
    const rendererPath = resolveConfinedPath(
      GENERATED_DIR,
      `${toPascalSlug(slug)}Page.tsx`
    );
    if (fs.existsSync(blocksPath)) fs.unlinkSync(blocksPath);
    if (fs.existsSync(rendererPath)) fs.unlinkSync(rendererPath);
    deleteDomainsForSlug(DOMAINS_FILE, slug);
    res.json({ deleted: slug });
  });

  app.get('/api/admin/files/:slug', requireAdmin, (req, res) => {
    const slug = String(req.params.slug || '').toLowerCase();
    if (!isValidSlug(slug)) {
      res.status(400).json({ error: 'Invalid slug.' });
      return;
    }
    const blocksFilename = `${slug}.blocks.json`;
    const legacyRendererFilename = `${toPascalSlug(slug)}Page.tsx`;
    const blocksPath = resolveConfinedPath(PAGES_DIR, blocksFilename);
    const legacyRendererPath = resolveConfinedPath(GENERATED_DIR, legacyRendererFilename);
    const dynamicRendererPath = path.resolve(__dirname, 'src', 'components', 'DynamicPageRenderer.tsx');

    if (!fs.existsSync(blocksPath)) {
      res.status(404).json({ error: 'Page configuration file not found.' });
      return;
    }

    const useLegacy = fs.existsSync(legacyRendererPath);
    res.json({
      blocksFile: `content/pages/${blocksFilename}`,
      blocksContent: fs.readFileSync(blocksPath, 'utf8'),
      rendererFile: useLegacy
        ? `src/pages/generated/${legacyRendererFilename}`
        : 'src/components/DynamicPageRenderer.tsx',
      rendererContent: useLegacy
        ? fs.readFileSync(legacyRendererPath, 'utf8')
        : fs.readFileSync(dynamicRendererPath, 'utf8'),
    });
  });

  // Domain mapping CRUD (protected admin)
  app.get('/api/domains', requireAdmin, (_req, res) => {
    res.json(readDomainsFromDisk(DOMAINS_FILE));
  });

  app.post('/api/domains', requireAdmin, (req, res) => {
    const slug = String(req.body?.slug || '').trim().toLowerCase();
    const domain = String(req.body?.domain || '').trim();
    const isPrimary = Boolean(req.body?.isPrimary);
    const documentRoot =
      typeof req.body?.documentRoot === 'string' ? req.body.documentRoot : undefined;

    if (!isValidSlug(slug) || !readSinglePageFromDisk(slug)) {
      res.status(400).json({ error: 'Target landing page slug does not exist.' });
      return;
    }

    try {
      const created = createDomainMapping(DOMAINS_FILE, {
        domain,
        slug,
        isPrimary,
        documentRoot,
      });
      res.status(201).json(created);
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Could not add domain mapping.',
      });
    }
  });

  app.put('/api/domains/:id', requireAdmin, (req, res) => {
    const id = String(req.params.id || '').trim();
    if (!id) {
      res.status(400).json({ error: 'Domain ID is required.' });
      return;
    }
    const slug =
      typeof req.body?.slug === 'string' ? req.body.slug.trim().toLowerCase() : undefined;
    if (slug && (!isValidSlug(slug) || !readSinglePageFromDisk(slug))) {
      res.status(400).json({ error: 'Invalid target page slug.' });
      return;
    }

    try {
      const updated = updateDomainMapping(DOMAINS_FILE, id, {
        domain: typeof req.body?.domain === 'string' ? req.body.domain : undefined,
        slug,
        isPrimary:
          typeof req.body?.isPrimary === 'boolean' ? req.body.isPrimary : undefined,
        cpanelConfigured:
          typeof req.body?.cpanelConfigured === 'boolean'
            ? req.body.cpanelConfigured
            : undefined,
        documentRoot:
          typeof req.body?.documentRoot === 'string' ? req.body.documentRoot : undefined,
      });
      res.json(updated);
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Could not update domain mapping.',
      });
    }
  });

  app.delete('/api/domains/:id', requireAdmin, (req, res) => {
    const id = String(req.params.id || '').trim();
    try {
      deleteDomainMapping(DOMAINS_FILE, id);
      res.json({ deleted: id });
    } catch (err) {
      res.status(404).json({
        error: err instanceof Error ? err.message : 'Domain mapping not found.',
      });
    }
  });

  // Standalone cPanel ZIP build & export endpoint
  app.post('/api/admin/export/:slug', requireAdmin, async (req, res) => {
    const slug = String(req.params.slug || '').toLowerCase();
    if (!isValidSlug(slug)) {
      res.status(400).json({ error: 'Invalid page slug.' });
      return;
    }
    const page = readSinglePageFromDisk(slug);
    if (!page) {
      res.status(404).json({ error: 'Landing page not found.' });
      return;
    }

    const pageDomains = readDomainsFromDisk(DOMAINS_FILE).filter((d) => d.slug === slug);
    const requestedDomain =
      typeof req.body?.domain === 'string' && req.body.domain.trim()
        ? req.body.domain.trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0].split(':')[0].replace(/^www\./, '')
        : undefined;

    try {
      const result = await buildClientExportZip({
        page,
        domains: pageDomains,
        primaryDomainOverride: requestedDomain,
        rootDir: __dirname,
      });

      const updatedPage: PageDocument = {
        ...page,
        deployment: {
          status: 'exported',
          lastExportedAt: new Date().toISOString(),
          lastExportedDomain: result.exportedDomain,
          lastArchiveName: result.archiveFilename,
          lastAssetCount: result.assetCount,
          lastBundleSizeBytes: result.zipBuffer.length,
        },
      };
      writePageFilesToDisk(updatedPage);

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${result.archiveFilename.replace(/[^a-zA-Z0-9._-]/g, '-')}"`
      );
      res.setHeader('X-Export-Archive-Name', result.archiveFilename);
      res.setHeader('X-Export-Domain', result.exportedDomain);
      res.setHeader('X-Export-Asset-Count', String(result.assetCount));
      res.setHeader('X-Export-File-Count', String(result.fileList.length));
      res.send(result.zipBuffer);
    } catch (err) {
      console.error('Export failed:', err);
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to build standalone deployment ZIP.',
      });
    }
  });

  // Image upload endpoint (base64 data URI validated by magic bytes, organized per client slug when provided)
  app.post('/api/upload', requireAdmin, (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const clientSlug =
      typeof req.body?.slug === 'string' ? req.body.slug.trim().toLowerCase() : '';
    const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(
      dataUrl
    );
    if (!match) {
      res.status(400).json({ error: 'Only PNG, JPEG, or WebP images are supported.' });
      return;
    }
    const mime = match[1];
    const buf = Buffer.from(match[2], 'base64');
    if (buf.length === 0 || buf.length > 4 * 1024 * 1024) {
      res.status(400).json({ error: 'Image file size must be under 4 MB.' });
      return;
    }

    // Verify magic bytes
    const isPng = buf.slice(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
    const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    const isWebp =
      buf.slice(0, 4).toString('ascii') === 'RIFF' &&
      buf.slice(8, 12).toString('ascii') === 'WEBP';

    if ((mime === 'image/png' && !isPng) || (mime === 'image/jpeg' && !isJpeg) || (mime === 'image/webp' && !isWebp)) {
      res.status(400).json({ error: 'File contents do not match declared image type.' });
      return;
    }

    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const filename = `upload-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    if (clientSlug && isValidSlug(clientSlug)) {
      const clientDir = resolveConfinedPath(UPLOADS_DIR, clientSlug);
      fs.mkdirSync(clientDir, { recursive: true });
      const dest = resolveConfinedPath(clientDir, filename);
      fs.writeFileSync(dest, buf);
      res.status(201).json({ url: `/uploads/${clientSlug}/${filename}` });
      return;
    }
    const dest = resolveConfinedPath(UPLOADS_DIR, filename);
    fs.writeFileSync(dest, buf);
    res.status(201).json({ url: `/uploads/${filename}` });
  });

  // Public analytics tracking & inquiry capture
  app.post('/api/analytics/track', (req, res) => {
    const slug = String(req.body?.slug || '').toLowerCase();
    const device = req.body?.device === 'mobile' ? 'mobile' : 'desktop';
    if (!isValidSlug(slug)) {
      res.status(400).json({ error: 'Invalid slug' });
      return;
    }

    const analytics = readAnalytics();
    if (!analytics.pageStats[slug]) {
      analytics.pageStats[slug] = { views: 0, desktopViews: 0, mobileViews: 0, inquiries: 0 };
    }
    analytics.pageStats[slug].views += 1;
    if (device === 'mobile') {
      analytics.pageStats[slug].mobileViews += 1;
    } else {
      analytics.pageStats[slug].desktopViews += 1;
    }

    const today = new Date().toISOString().slice(0, 10);
    const todayPoint = analytics.dailyTrend.find((pt) => pt.date === today);
    if (todayPoint) {
      todayPoint.views += 1;
    } else {
      analytics.dailyTrend.push({ date: today, views: 1, inquiries: 0 });
      if (analytics.dailyTrend.length > 7) {
        analytics.dailyTrend = analytics.dailyTrend.slice(-7);
      }
    }

    writeAnalytics(analytics);
    res.json({ ok: true });
  });

  app.post('/api/inquiries', (req, res) => {
    const slug = String(req.body?.slug || '').toLowerCase();
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim();
    if (!isValidSlug(slug) || !name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Valid name, email, and page slug are required.' });
      return;
    }

    const pageName = String(req.body?.pageName || slug).slice(0, 80);
    const record: InquiryRecord = {
      id: `inq-${crypto.randomBytes(5).toString('hex')}`,
      slug,
      pageName,
      name: name.slice(0, 100),
      email: email.slice(0, 140),
      phone: String(req.body?.phone || '').slice(0, 40),
      detail: String(req.body?.detail || '').slice(0, 160),
      message: String(req.body?.message || '').slice(0, 1000),
      createdAt: new Date().toISOString(),
    };

    const inquiries = readInquiries();
    inquiries.unshift(record);
    fs.writeFileSync(INQUIRIES_FILE, JSON.stringify(inquiries.slice(0, 200), null, 2), 'utf8');

    const analytics = readAnalytics();
    if (!analytics.pageStats[slug]) {
      analytics.pageStats[slug] = { views: 1, desktopViews: 1, mobileViews: 0, inquiries: 0 };
    }
    analytics.pageStats[slug].inquiries += 1;
    const today = new Date().toISOString().slice(0, 10);
    const todayPoint = analytics.dailyTrend.find((pt) => pt.date === today);
    if (todayPoint) {
      todayPoint.inquiries += 1;
    }
    writeAnalytics(analytics);

    res.status(201).json({ ok: true, id: record.id });
  });

  app.get('/api/analytics/summary', requireAdmin, (_req, res) => {
    const pages = readAllPagesFromDisk();
    const analytics = readAnalytics();
    const inquiries = readInquiries();

    let totalViews = 0;
    let totalDesktopViews = 0;
    let totalMobileViews = 0;
    let totalInquiries = 0;

    const pageRows = pages.map((page) => {
      const stat = analytics.pageStats[page.slug] || {
        views: 0,
        desktopViews: 0,
        mobileViews: 0,
        inquiries: 0,
      };
      totalViews += stat.views;
      totalDesktopViews += stat.desktopViews;
      totalMobileViews += stat.mobileViews;
      totalInquiries += stat.inquiries;

      return {
        slug: page.slug,
        name: page.name,
        industry: page.industry,
        views: stat.views,
        desktopViews: stat.desktopViews,
        mobileViews: stat.mobileViews,
        inquiries: stat.inquiries,
        conversionRate: stat.views > 0 ? (stat.inquiries / stat.views) * 100 : 0,
      };
    });

    const summary: AnalyticsSummary = {
      totalViews,
      totalDesktopViews,
      totalMobileViews,
      totalInquiries,
      overallConversionRate: totalViews > 0 ? (totalInquiries / totalViews) * 100 : 0,
      pages: pageRows,
      dailyTrend: analytics.dailyTrend.slice(-7),
      inquiries,
    };

    res.json(summary);
  });

  // Public subscription plans, GCash checkout & subscriber lookup
  app.get('/api/subscriptions/plans', (_req, res) => {
    res.json(getPublicPlansAndGcash(SUBSCRIPTIONS_FILE));
  });

  app.post('/api/subscriptions/subscribe', (req, res) => {
    try {
      const receiptUrl = saveValidatedReceiptImage(req.body?.receiptDataUrl);
      const created = createSubscriptionWithGcash(SUBSCRIPTIONS_FILE, {
        subscriberName: String(req.body?.subscriberName || ''),
        email: String(req.body?.email || ''),
        gcashMobile: String(req.body?.gcashMobile || ''),
        businessName: String(req.body?.businessName || ''),
        targetPageSlug:
          typeof req.body?.targetPageSlug === 'string'
            ? req.body.targetPageSlug
            : undefined,
        planId: String(req.body?.planId || ''),
        billingCycle: req.body?.billingCycle === 'annual' ? 'annual' : 'monthly',
        gcashReference: String(req.body?.gcashReference || ''),
        receiptUrl,
      });
      res.status(201).json(created);
    } catch (err) {
      const status = (err as Error & { statusCode?: number }).statusCode || 400;
      res.status(status).json({
        error: err instanceof Error ? err.message : 'Subscription submission failed.',
      });
    }
  });

  app.post('/api/subscriptions/lookup', (req, res) => {
    const email = String(req.body?.email || '').trim();
    const reference = String(req.body?.reference || '').trim();
    if (!email || !reference) {
      res.status(400).json({ error: 'Email and Subscription ID or GCash Ref # are required.' });
      return;
    }
    const found = lookupSubscriberRecords(SUBSCRIPTIONS_FILE, email, reference);
    if (!found) {
      res.status(404).json({
        error: 'No subscription matched that email and reference number.',
      });
      return;
    }
    res.json(found);
  });

  app.post('/api/subscriptions/renew', (req, res) => {
    try {
      const receiptUrl = saveValidatedReceiptImage(req.body?.receiptDataUrl);
      const renewed = submitRenewalGcashPayment(SUBSCRIPTIONS_FILE, {
        subscriptionId: String(req.body?.subscriptionId || ''),
        email: String(req.body?.email || ''),
        billingCycle:
          req.body?.billingCycle === 'annual'
            ? 'annual'
            : req.body?.billingCycle === 'monthly'
            ? 'monthly'
            : undefined,
        gcashMobile: String(req.body?.gcashMobile || ''),
        gcashReference: String(req.body?.gcashReference || ''),
        receiptUrl,
      });
      res.status(201).json(renewed);
    } catch (err) {
      const status = (err as Error & { statusCode?: number }).statusCode || 400;
      res.status(status).json({
        error: err instanceof Error ? err.message : 'Renewal payment submission failed.',
      });
    }
  });

  // Protected admin subscription plan editing & GCash payment ledger routes
  app.get('/api/admin/subscriptions', requireAdmin, (_req, res) => {
    res.json(getAdminSubscriptionSummary(SUBSCRIPTIONS_FILE));
  });

  app.put('/api/admin/subscriptions/gcash', requireAdmin, (req, res) => {
    try {
      const updated = updateGcashConfig(SUBSCRIPTIONS_FILE, {
        merchantName: req.body?.merchantName,
        gcashNumber: req.body?.gcashNumber,
        qrImageUrl: req.body?.qrImageUrl,
        instructions: req.body?.instructions,
      });
      res.json(updated);
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Could not update GCash configuration.',
      });
    }
  });

  app.post('/api/admin/subscriptions/plans', requireAdmin, (req, res) => {
    try {
      const created = upsertSubscriptionPlan(SUBSCRIPTIONS_FILE, req.body || {}, true);
      res.status(201).json(created);
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Could not create subscription plan.',
      });
    }
  });

  app.put('/api/admin/subscriptions/plans/:planId', requireAdmin, (req, res) => {
    try {
      const updated = upsertSubscriptionPlan(
        SUBSCRIPTIONS_FILE,
        { ...(req.body || {}), id: String(req.params.planId || '') },
        false
      );
      res.json(updated);
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Could not update subscription plan.',
      });
    }
  });

  app.delete('/api/admin/subscriptions/plans/:planId', requireAdmin, (req, res) => {
    try {
      const planId = String(req.params.planId || '').trim();
      deleteSubscriptionPlan(SUBSCRIPTIONS_FILE, planId);
      res.json({ deleted: planId });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Could not delete subscription plan.',
      });
    }
  });

  app.put('/api/admin/subscriptions/payments/:paymentId', requireAdmin, (req, res) => {
    try {
      const paymentId = String(req.params.paymentId || '').trim();
      const status = req.body?.status;
      const notes = typeof req.body?.notes === 'string' ? req.body.notes : undefined;
      const result = updatePaymentStatus(SUBSCRIPTIONS_FILE, paymentId, status, notes);
      res.json(result);
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Could not update payment status.',
      });
    }
  });

  app.put('/api/admin/subscriptions/records/:subscriptionId', requireAdmin, (req, res) => {
    try {
      const subscriptionId = String(req.params.subscriptionId || '').trim();
      const updated = updateSubscriptionRecordStatus(SUBSCRIPTIONS_FILE, subscriptionId, {
        status: req.body?.status,
        planId: typeof req.body?.planId === 'string' ? req.body.planId : undefined,
      });
      res.json(updated);
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Could not update subscription record.',
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Fieldcraft Studio listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
