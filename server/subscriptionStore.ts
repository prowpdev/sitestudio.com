import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  BillingCycle,
  GcashMerchantConfig,
  PaymentRecord,
  PaymentStatus,
  SubscriptionAdminSummary,
  SubscriptionPlan,
  SubscriptionRecord,
  SubscriptionStatus,
} from '../src/types/subscription';

interface SubscriptionStoreData {
  plans: SubscriptionPlan[];
  gcashConfig: GcashMerchantConfig;
  subscriptions: SubscriptionRecord[];
  payments: PaymentRecord[];
}

const DEFAULT_TIMESTAMP = '2026-11-30T20:55:00.000Z';

const DEFAULT_PLANS: SubscriptionPlan[] = [
  {
    id: 'starter-site',
    name: 'Starter Client Site',
    audience: 'For single-location businesses & solo practitioners',
    tagline: 'Launch one custom-branded landing page with modular blocks, SEO metadata, and inquiry capture.',
    monthlyPricePhp: 1490,
    annualPricePhp: 14900,
    currency: 'PHP',
    maxPages: 1,
    maxDomains: 1,
    features: [
      '1 published landing page with 10+ modular blocks',
      '1 custom domain mapping & canonical SEO setup',
      'Standalone cPanel static ZIP export',
      'Built-in inquiry inbox & traffic analytics',
    ],
    badge: 'Essential',
    featured: false,
    active: true,
    ctaLabel: 'Select Starter Plan',
    sortOrder: 1,
    updatedAt: DEFAULT_TIMESTAMP,
  },
  {
    id: 'studio-growth',
    name: 'Studio Multi-Domain',
    audience: 'For hospitality groups, clinics & growing brands',
    tagline: 'Run up to 5 independent client domains with full branding headers, sliders, and priority cPanel builds.',
    monthlyPricePhp: 3490,
    annualPricePhp: 34900,
    currency: 'PHP',
    maxPages: 5,
    maxDomains: 5,
    features: [
      'Up to 5 independent landing pages & custom domains',
      'All 18 industry block types (pricing, FAQ, showcase, sliders)',
      'Custom brand logos, headers, footers & social profiles',
      'Unlimited cPanel ZIP builds & asset packaging',
    ],
    badge: 'Most Popular',
    featured: true,
    active: true,
    ctaLabel: 'Choose Multi-Domain',
    sortOrder: 2,
    updatedAt: DEFAULT_TIMESTAMP,
  },
  {
    id: 'agency-portfolio',
    name: 'Agency Portfolio',
    audience: 'For creative agencies & multi-property operators',
    tagline: 'Scale unlimited seasonal campaigns and 25 client domains from one centralized publishing console.',
    monthlyPricePhp: 6990,
    annualPricePhp: 69900,
    currency: 'PHP',
    maxPages: 25,
    maxDomains: 25,
    features: [
      'Up to 25 active landing pages & custom domains',
      'Template cloning across 15 curated industry layouts',
      'Multi-domain DNS & cPanel root directory management',
      'Dedicated conversion tracking & CSV payment exports',
    ],
    badge: 'Scale',
    featured: false,
    active: true,
    ctaLabel: 'Select Agency Plan',
    sortOrder: 3,
    updatedAt: DEFAULT_TIMESTAMP,
  },
];

const DEFAULT_GCASH_CONFIG: GcashMerchantConfig = {
  merchantName: 'Fieldcraft Studio PH',
  gcashNumber: '0917 842 5510',
  instructions:
    'Open your GCash app, tap Send Money or Scan QR, enter the exact PHP total for your chosen plan, and copy your 13-digit Reference Number into the form below.',
  updatedAt: DEFAULT_TIMESTAMP,
};

function createDefaultStore(): SubscriptionStoreData {
  return {
    plans: structuredClone(DEFAULT_PLANS),
    gcashConfig: { ...DEFAULT_GCASH_CONFIG },
    subscriptions: [],
    payments: [],
  };
}

export function normalizePlanId(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function normalizePhMobile(raw: string): string | null {
  const digits = raw.replace(/[\s()-]/g, '').trim();
  if (/^09\d{9}$/.test(digits)) {
    return digits;
  }
  if (/^\+639\d{9}$/.test(digits)) {
    return `0${digits.slice(3)}`;
  }
  if (/^639\d{9}$/.test(digits)) {
    return `0${digits.slice(2)}`;
  }
  return null;
}

export function normalizeGcashReference(raw: string): string | null {
  const cleaned = raw.trim().toUpperCase().replace(/[\s-]+/g, '');
  if (!/^[A-Z0-9]{8,24}$/.test(cleaned)) {
    return null;
  }
  return cleaned;
}

function sanitizeSafeText(raw: unknown, maxLen: number, fallback = ''): string {
  if (typeof raw !== 'string') return fallback;
  return raw.trim().slice(0, maxLen);
}

function sanitizeSafeUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function computePeriodEnd(startIso: string, cycle: BillingCycle): string {
  const d = new Date(startIso);
  if (Number.isNaN(d.getTime())) {
    const now = new Date();
    now.setUTCDate(now.getUTCDate() + (cycle === 'annual' ? 365 : 30));
    return now.toISOString();
  }
  if (cycle === 'annual') {
    d.setUTCFullYear(d.getUTCFullYear() + 1);
  } else {
    d.setUTCDate(d.getUTCDate() + 30);
  }
  return d.toISOString();
}

export function readSubscriptionStore(storeFile: string): SubscriptionStoreData {
  fs.mkdirSync(path.dirname(storeFile), { recursive: true });
  if (!fs.existsSync(storeFile)) {
    const seeded = createDefaultStore();
    fs.writeFileSync(storeFile, JSON.stringify(seeded, null, 2), 'utf8');
    return seeded;
  }

  try {
    const raw = fs.readFileSync(storeFile, 'utf8');
    const parsed = JSON.parse(raw) as Partial<SubscriptionStoreData>;
    const plans =
      Array.isArray(parsed.plans) && parsed.plans.length > 0
        ? parsed.plans
        : structuredClone(DEFAULT_PLANS);
    const gcashConfig: GcashMerchantConfig =
      parsed.gcashConfig && typeof parsed.gcashConfig === 'object'
        ? {
            merchantName:
              sanitizeSafeText(parsed.gcashConfig.merchantName, 80) ||
              DEFAULT_GCASH_CONFIG.merchantName,
            gcashNumber:
              sanitizeSafeText(parsed.gcashConfig.gcashNumber, 24) ||
              DEFAULT_GCASH_CONFIG.gcashNumber,
            qrImageUrl: sanitizeSafeUrl(parsed.gcashConfig.qrImageUrl),
            instructions:
              sanitizeSafeText(parsed.gcashConfig.instructions, 500) ||
              DEFAULT_GCASH_CONFIG.instructions,
            updatedAt: parsed.gcashConfig.updatedAt || DEFAULT_TIMESTAMP,
          }
        : { ...DEFAULT_GCASH_CONFIG };

    return {
      plans: plans.slice().sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
      gcashConfig,
      subscriptions: Array.isArray(parsed.subscriptions) ? parsed.subscriptions : [],
      payments: Array.isArray(parsed.payments) ? parsed.payments : [],
    };
  } catch {
    const seeded = createDefaultStore();
    fs.writeFileSync(storeFile, JSON.stringify(seeded, null, 2), 'utf8');
    return seeded;
  }
}

function writeSubscriptionStore(storeFile: string, data: SubscriptionStoreData): void {
  fs.mkdirSync(path.dirname(storeFile), { recursive: true });
  fs.writeFileSync(storeFile, JSON.stringify(data, null, 2), 'utf8');
}

export function getPublicPlansAndGcash(storeFile: string): {
  plans: SubscriptionPlan[];
  gcashConfig: GcashMerchantConfig;
} {
  const store = readSubscriptionStore(storeFile);
  return {
    plans: store.plans
      .filter((p) => p.active)
      .sort((a, b) => a.sortOrder - b.sortOrder),
    gcashConfig: store.gcashConfig,
  };
}

export function getAdminSubscriptionSummary(storeFile: string): SubscriptionAdminSummary {
  const store = readSubscriptionStore(storeFile);
  const sortedPlans = store.plans.slice().sort((a, b) => a.sortOrder - b.sortOrder);
  const sortedSubs = store.subscriptions
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const sortedPayments = store.payments
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  let totalVerifiedRevenuePhp = 0;
  let pendingPaymentsCount = 0;

  for (const p of sortedPayments) {
    if (p.status === 'verified') {
      totalVerifiedRevenuePhp += p.amountPhp;
    } else if (p.status === 'pending') {
      pendingPaymentsCount += 1;
    }
  }

  let activeSubscriptions = 0;
  let monthlyRecurringPhp = 0;

  for (const s of sortedSubs) {
    if (s.status === 'active') {
      activeSubscriptions += 1;
      monthlyRecurringPhp +=
        s.billingCycle === 'annual' ? Math.round(s.amountPhp / 12) : s.amountPhp;
    }
  }

  return {
    plans: sortedPlans,
    gcashConfig: store.gcashConfig,
    subscriptions: sortedSubs,
    payments: sortedPayments,
    metrics: {
      totalVerifiedRevenuePhp,
      activeSubscriptions,
      pendingPaymentsCount,
      monthlyRecurringPhp,
      totalSubscriptions: sortedSubs.length,
    },
  };
}

export function updateGcashConfig(
  storeFile: string,
  input: Partial<GcashMerchantConfig>
): GcashMerchantConfig {
  const store = readSubscriptionStore(storeFile);
  const merchantName = sanitizeSafeText(input.merchantName, 80);
  const gcashNumber = sanitizeSafeText(input.gcashNumber, 24);
  const instructions = sanitizeSafeText(input.instructions, 500);

  if (!merchantName) {
    throw new Error('GCash merchant account name is required.');
  }
  const normalizedPhone = normalizePhMobile(gcashNumber);
  if (!normalizedPhone) {
    throw new Error('Enter a valid Philippine GCash mobile number (e.g., 09178425510).');
  }

  const formattedNumber = `${normalizedPhone.slice(0, 4)} ${normalizedPhone.slice(4, 7)} ${normalizedPhone.slice(7)}`;

  store.gcashConfig = {
    merchantName,
    gcashNumber: formattedNumber,
    qrImageUrl:
      input.qrImageUrl === ''
        ? undefined
        : sanitizeSafeUrl(input.qrImageUrl) ?? store.gcashConfig.qrImageUrl,
    instructions: instructions || store.gcashConfig.instructions,
    updatedAt: new Date().toISOString(),
  };
  writeSubscriptionStore(storeFile, store);
  return store.gcashConfig;
}

export function upsertSubscriptionPlan(
  storeFile: string,
  input: {
    id?: string;
    name: string;
    audience?: string;
    tagline?: string;
    monthlyPricePhp: number;
    annualPricePhp: number;
    maxPages?: number;
    maxDomains?: number;
    features?: string[];
    badge?: string;
    featured?: boolean;
    active?: boolean;
    ctaLabel?: string;
    sortOrder?: number;
  },
  isNew: boolean
): SubscriptionPlan {
  const store = readSubscriptionStore(storeFile);
  const id = normalizePlanId(input.id || input.name || '');
  if (!id || id.length < 2) {
    throw new Error('Plan ID or name must contain at least 2 valid characters.');
  }

  const name = sanitizeSafeText(input.name, 70);
  if (!name) {
    throw new Error('Plan name is required.');
  }

  const monthlyPricePhp = Math.round(Number(input.monthlyPricePhp));
  const annualPricePhp = Math.round(Number(input.annualPricePhp));
  if (!Number.isFinite(monthlyPricePhp) || monthlyPricePhp < 100 || monthlyPricePhp > 1_000_000) {
    throw new Error('Monthly price must be between ₱100 and ₱1,000,000.');
  }
  if (!Number.isFinite(annualPricePhp) || annualPricePhp < 100 || annualPricePhp > 10_000_000) {
    throw new Error('Annual price must be between ₱100 and ₱10,000,000.');
  }

  const existingIdx = store.plans.findIndex((p) => p.id === id);
  if (isNew && existingIdx !== -1) {
    throw new Error(`A subscription plan with ID "${id}" already exists.`);
  }
  if (!isNew && existingIdx === -1) {
    throw new Error('Subscription plan not found.');
  }

  const existing = existingIdx !== -1 ? store.plans[existingIdx] : undefined;
  const maxPages = Math.min(500, Math.max(1, Math.round(Number(input.maxPages ?? existing?.maxPages ?? 1))));
  const maxDomains = Math.min(500, Math.max(1, Math.round(Number(input.maxDomains ?? existing?.maxDomains ?? 1))));

  const features = Array.isArray(input.features)
    ? input.features.map((f) => sanitizeSafeText(f, 120)).filter(Boolean).slice(0, 10)
    : existing?.features ?? ['Dedicated landing page & inquiry tracking'];

  const nextPlan: SubscriptionPlan = {
    id,
    name,
    audience: sanitizeSafeText(input.audience, 110) || existing?.audience || 'For growing client brands',
    tagline: sanitizeSafeText(input.tagline, 220) || existing?.tagline || 'Custom landing pages and domain management.',
    monthlyPricePhp,
    annualPricePhp,
    currency: 'PHP',
    maxPages,
    maxDomains,
    features: features.length > 0 ? features : ['Custom landing page hosting & SEO'],
    badge:
      typeof input.badge === 'string'
        ? sanitizeSafeText(input.badge, 32) || undefined
        : existing?.badge,
    featured:
      typeof input.featured === 'boolean' ? input.featured : Boolean(existing?.featured),
    active: typeof input.active === 'boolean' ? input.active : existing?.active ?? true,
    ctaLabel: sanitizeSafeText(input.ctaLabel, 40) || existing?.ctaLabel || 'Select Plan',
    sortOrder: Number.isFinite(Number(input.sortOrder))
      ? Math.max(1, Math.round(Number(input.sortOrder)))
      : existing?.sortOrder ?? store.plans.length + 1,
    updatedAt: new Date().toISOString(),
  };

  if (existingIdx !== -1) {
    store.plans[existingIdx] = nextPlan;
  } else {
    store.plans.push(nextPlan);
  }
  writeSubscriptionStore(storeFile, store);
  return nextPlan;
}

export function deleteSubscriptionPlan(storeFile: string, planId: string): void {
  const store = readSubscriptionStore(storeFile);
  if (store.plans.length <= 1) {
    throw new Error('At least one subscription plan must remain available.');
  }
  const hasSubscribers = store.subscriptions.some((s) => s.planId === planId);
  if (hasSubscribers) {
    throw new Error(
      'Cannot delete a plan with existing subscriber records. Toggle Active off to archive it instead.'
    );
  }
  const next = store.plans.filter((p) => p.id !== planId);
  if (next.length === store.plans.length) {
    throw new Error('Subscription plan not found.');
  }
  store.plans = next;
  writeSubscriptionStore(storeFile, store);
}

export function createSubscriptionWithGcash(
  storeFile: string,
  input: {
    subscriberName: string;
    email: string;
    gcashMobile: string;
    businessName: string;
    targetPageSlug?: string;
    planId: string;
    billingCycle: BillingCycle;
    gcashReference: string;
    receiptUrl?: string;
  }
): { subscription: SubscriptionRecord; payment: PaymentRecord } {
  const store = readSubscriptionStore(storeFile);

  const subscriberName = sanitizeSafeText(input.subscriberName, 100);
  const email = sanitizeSafeText(input.email, 140).toLowerCase();
  const businessName = sanitizeSafeText(input.businessName, 100);
  const gcashMobile = normalizePhMobile(input.gcashMobile || '');
  const gcashReference = normalizeGcashReference(input.gcashReference || '');
  const billingCycle: BillingCycle = input.billingCycle === 'annual' ? 'annual' : 'monthly';

  if (!subscriberName || subscriberName.length < 2) {
    throw new Error('Full name is required.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Enter a valid email address.');
  }
  if (!gcashMobile) {
    throw new Error('Enter a valid Philippine GCash mobile number (09XXXXXXXXX).');
  }
  if (!businessName) {
    throw new Error('Business or client brand name is required.');
  }
  if (!gcashReference) {
    throw new Error(
      'Enter a valid GCash Reference Number (8–24 letters/numbers, e.g., 4019882731042).'
    );
  }

  const plan = store.plans.find((p) => p.id === input.planId && p.active);
  if (!plan) {
    throw new Error('Selected subscription plan is unavailable.');
  }

  const duplicateRef = store.payments.some(
    (p) => p.gcashReference === gcashReference && p.status !== 'rejected'
  );
  if (duplicateRef) {
    const err = new Error(
      `GCash Reference #${gcashReference} has already been submitted. Check your payment tracking lookup or verify the reference number.`
    );
    (err as Error & { statusCode?: number }).statusCode = 409;
    throw err;
  }

  const now = new Date().toISOString();
  const subId = `SUB-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const payId = `PAY-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const amountPhp =
    billingCycle === 'annual' ? plan.annualPricePhp : plan.monthlyPricePhp;

  const targetPageSlug =
    typeof input.targetPageSlug === 'string' && /^[a-z0-9-]{2,64}$/.test(input.targetPageSlug.trim())
      ? input.targetPageSlug.trim()
      : undefined;

  const subscription: SubscriptionRecord = {
    id: subId,
    subscriberName,
    email,
    gcashMobile,
    businessName,
    targetPageSlug,
    planId: plan.id,
    planName: plan.name,
    billingCycle,
    amountPhp,
    status: 'pending_verification',
    currentPeriodStart: now,
    currentPeriodEnd: computePeriodEnd(now, billingCycle),
    latestPaymentId: payId,
    createdAt: now,
    updatedAt: now,
  };

  const payment: PaymentRecord = {
    id: payId,
    subscriptionId: subId,
    subscriberName,
    email,
    planId: plan.id,
    planName: plan.name,
    billingCycle,
    amountPhp,
    paymentMethod: 'gcash',
    gcashMobile,
    gcashReference,
    receiptUrl: sanitizeSafeUrl(input.receiptUrl),
    status: 'pending',
    notes: 'Submitted via GCash checkout. Awaiting merchant reference verification.',
    paidAt: now,
    createdAt: now,
  };

  store.subscriptions.unshift(subscription);
  store.payments.unshift(payment);
  writeSubscriptionStore(storeFile, store);

  return { subscription, payment };
}

export function submitRenewalGcashPayment(
  storeFile: string,
  input: {
    subscriptionId: string;
    email: string;
    billingCycle?: BillingCycle;
    gcashMobile: string;
    gcashReference: string;
    receiptUrl?: string;
  }
): { subscription: SubscriptionRecord; payment: PaymentRecord } {
  const store = readSubscriptionStore(storeFile);
  const subId = sanitizeSafeText(input.subscriptionId, 32).toUpperCase();
  const email = sanitizeSafeText(input.email, 140).toLowerCase();
  const gcashMobile = normalizePhMobile(input.gcashMobile || '');
  const gcashReference = normalizeGcashReference(input.gcashReference || '');

  if (!gcashMobile) {
    throw new Error('Enter a valid Philippine GCash mobile number (09XXXXXXXXX).');
  }
  if (!gcashReference) {
    throw new Error('Enter a valid GCash Reference Number (8–24 characters).');
  }

  const sub = store.subscriptions.find(
    (s) => s.id === subId && s.email.toLowerCase() === email
  );
  if (!sub) {
    throw new Error('Matching subscription record not found for that email address.');
  }

  const duplicateRef = store.payments.some(
    (p) => p.gcashReference === gcashReference && p.status !== 'rejected'
  );
  if (duplicateRef) {
    const err = new Error(`GCash Reference #${gcashReference} has already been recorded.`);
    (err as Error & { statusCode?: number }).statusCode = 409;
    throw err;
  }

  const plan = store.plans.find((p) => p.id === sub.planId);
  const cycle: BillingCycle =
    input.billingCycle === 'annual' || input.billingCycle === 'monthly'
      ? input.billingCycle
      : sub.billingCycle;
  const amountPhp = plan
    ? cycle === 'annual'
      ? plan.annualPricePhp
      : plan.monthlyPricePhp
    : sub.amountPhp;

  const now = new Date().toISOString();
  const payId = `PAY-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  const payment: PaymentRecord = {
    id: payId,
    subscriptionId: sub.id,
    subscriberName: sub.subscriberName,
    email: sub.email,
    planId: sub.planId,
    planName: plan?.name || sub.planName,
    billingCycle: cycle,
    amountPhp,
    paymentMethod: 'gcash',
    gcashMobile,
    gcashReference,
    receiptUrl: sanitizeSafeUrl(input.receiptUrl),
    status: 'pending',
    notes: 'Renewal payment submitted via GCash. Awaiting admin verification.',
    paidAt: now,
    createdAt: now,
  };

  sub.billingCycle = cycle;
  sub.amountPhp = amountPhp;
  sub.latestPaymentId = payId;
  sub.updatedAt = now;

  store.payments.unshift(payment);
  writeSubscriptionStore(storeFile, store);
  return { subscription: sub, payment };
}

export function lookupSubscriberRecords(
  storeFile: string,
  emailRaw: string,
  referenceRaw: string
): {
  subscription: SubscriptionRecord;
  payments: PaymentRecord[];
  plan?: SubscriptionPlan;
} | null {
  const email = sanitizeSafeText(emailRaw, 140).toLowerCase();
  const ref = sanitizeSafeText(referenceRaw, 40)
    .toUpperCase()
    .replace(/[\s]+/g, '');
  if (!email || !ref) return null;

  const store = readSubscriptionStore(storeFile);
  let sub = store.subscriptions.find(
    (s) => s.email.toLowerCase() === email && s.id.toUpperCase() === ref
  );

  if (!sub) {
    const cleanRef = ref.replace(/-/g, '');
    const matchedPay = store.payments.find(
      (p) =>
        p.email.toLowerCase() === email &&
        (p.id.toUpperCase() === ref || p.gcashReference === cleanRef)
    );
    if (matchedPay) {
      sub = store.subscriptions.find((s) => s.id === matchedPay.subscriptionId);
    }
  }

  if (!sub) return null;

  const payments = store.payments
    .filter((p) => p.subscriptionId === sub!.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const plan = store.plans.find((p) => p.id === sub!.planId);

  return { subscription: sub, payments, plan };
}

export function updatePaymentStatus(
  storeFile: string,
  paymentId: string,
  status: PaymentStatus,
  notes?: string
): { payment: PaymentRecord; subscription?: SubscriptionRecord } {
  const store = readSubscriptionStore(storeFile);
  const payment = store.payments.find((p) => p.id === paymentId);
  if (!payment) {
    throw new Error('Payment record not found.');
  }

  const validStatuses: PaymentStatus[] = ['pending', 'verified', 'rejected', 'refunded'];
  if (!validStatuses.includes(status)) {
    throw new Error('Invalid payment status.');
  }

  const now = new Date().toISOString();
  payment.status = status;
  if (typeof notes === 'string') {
    payment.notes = sanitizeSafeText(notes, 300) || payment.notes;
  }
  if (status === 'verified') {
    payment.verifiedAt = now;
  }

  const subscription = store.subscriptions.find(
    (s) => s.id === payment.subscriptionId
  );
  if (subscription) {
    if (status === 'verified') {
      subscription.status = 'active';
      subscription.currentPeriodStart = now;
      subscription.currentPeriodEnd = computePeriodEnd(now, payment.billingCycle);
    } else if (status === 'rejected') {
      const hasOtherVerified = store.payments.some(
        (p) => p.subscriptionId === subscription.id && p.id !== payment.id && p.status === 'verified'
      );
      if (!hasOtherVerified && subscription.status === 'pending_verification') {
        subscription.status = 'past_due';
      }
    }
    subscription.updatedAt = now;
  }

  writeSubscriptionStore(storeFile, store);
  return { payment, subscription };
}

export function updateSubscriptionRecordStatus(
  storeFile: string,
  subscriptionId: string,
  input: { status?: SubscriptionStatus; planId?: string }
): SubscriptionRecord {
  const store = readSubscriptionStore(storeFile);
  const sub = store.subscriptions.find((s) => s.id === subscriptionId);
  if (!sub) {
    throw new Error('Subscription record not found.');
  }

  const validStatuses: SubscriptionStatus[] = [
    'pending_verification',
    'active',
    'past_due',
    'cancelled',
  ];
  if (input.status) {
    if (!validStatuses.includes(input.status)) {
      throw new Error('Invalid subscription status.');
    }
    sub.status = input.status;
  }

  if (input.planId) {
    const plan = store.plans.find((p) => p.id === input.planId);
    if (!plan) {
      throw new Error('Target subscription plan not found.');
    }
    sub.planId = plan.id;
    sub.planName = plan.name;
    sub.amountPhp =
      sub.billingCycle === 'annual' ? plan.annualPricePhp : plan.monthlyPricePhp;
  }

  sub.updatedAt = new Date().toISOString();
  writeSubscriptionStore(storeFile, store);
  return sub;
}
