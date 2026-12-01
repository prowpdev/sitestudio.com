import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  FileImage,
  QrCode,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Upload,
  XCircle,
} from 'lucide-react';
import type { PageDocument } from '../types/page';
import type {
  BillingCycle,
  GcashMerchantConfig,
  PaymentRecord,
  PaymentStatus,
  SubscriptionPlan,
  SubscriptionRecord,
  SubscriptionStatus,
} from '../types/subscription';
import { ResilientImage } from './ResilientImage';

interface SubscribePageProps {
  pages: PageDocument[];
  initialPlanId?: string;
  initialPageSlug?: string;
  onBackHome: () => void;
}

function formatPhp(amount: number): string {
  return `₱${Number(amount || 0).toLocaleString('en-PH')}`;
}

function formatDateLabel(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function SubscriptionStatusText({ status }: { status: SubscriptionStatus }) {
  switch (status) {
    case 'active':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>Active Subscription</span>
        </span>
      );
    case 'pending_verification':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>Pending GCash Verification</span>
        </span>
      );
    case 'past_due':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
          <XCircle className="w-3.5 h-3.5 shrink-0" />
          <span>Action Needed / Past Due</span>
        </span>
      );
    case 'cancelled':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600">
          <XCircle className="w-3.5 h-3.5 shrink-0" />
          <span>Cancelled</span>
        </span>
      );
  }
}

function PaymentStatusText({ status }: { status: PaymentStatus }) {
  switch (status) {
    case 'verified':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>Verified</span>
        </span>
      );
    case 'pending':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>Pending Check</span>
        </span>
      );
    case 'rejected':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
          <XCircle className="w-3.5 h-3.5 shrink-0" />
          <span>Rejected</span>
        </span>
      );
    case 'refunded':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600">
          <RefreshCw className="w-3.5 h-3.5 shrink-0" />
          <span>Refunded</span>
        </span>
      );
  }
}

/**
 * Generates a deterministic crisp SVG matrix visual representing the GCash
 * payment payload when a custom QR image is not uploaded by the merchant.
 */
function GcashQrMatrixSvg({ payload }: { payload: string }) {
  const size = 21;
  const cells = useMemo(() => {
    let hash = 2166136261;
    for (let i = 0; i < payload.length; i++) {
      hash ^= payload.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const isFinder = (r: number, c: number) => {
      const inBox = (br: number, bc: number) => {
        const dr = r - br;
        const dc = c - bc;
        if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return null;
        if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true;
        if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return true;
        return false;
      };
      return inBox(0, 0) ?? inBox(0, size - 7) ?? inBox(size - 7, 0);
    };

    const matrix: boolean[][] = [];
    let seed = hash >>> 0;
    for (let r = 0; r < size; r++) {
      const row: boolean[] = [];
      for (let c = 0; c < size; c++) {
        const finder = isFinder(r, c);
        if (finder !== null) {
          row.push(finder);
        } else if (r >= 8 && r <= 12 && c >= 8 && c <= 12) {
          // Clear center zone for GCash emblem
          row.push(false);
        } else {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          row.push(((seed >> 16) & 1) === 1);
        }
      }
      matrix.push(row);
    }
    return matrix;
  }, [payload]);

  return (
    <div className="relative inline-flex items-center justify-center p-3 bg-white rounded-xl border border-stone-200">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-36 h-36"
        role="img"
        aria-label="GCash Merchant QR Code"
      >
        <rect width={size} height={size} fill="#FFFFFF" />
        {cells.map((row, r) =>
          row.map((dark, c) =>
            dark ? (
              <rect
                key={`${r}-${c}`}
                x={c}
                y={r}
                width={0.92}
                height={0.92}
                rx={0.18}
                fill="#0F172A"
              />
            ) : null
          )
        )}
      </svg>
      <div
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
      >
        <span className="w-7 h-7 rounded-md bg-[#007DFE] text-white font-display font-bold text-sm flex items-center justify-center shadow-xs">
          G
        </span>
      </div>
    </div>
  );
}

export function SubscribePage({
  pages,
  initialPlanId,
  initialPageSlug,
  onBackHome,
}: SubscribePageProps) {
  const [activeTab, setActiveTab] = useState<'subscribe' | 'track'>('subscribe');
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [gcashConfig, setGcashConfig] = useState<GcashMerchantConfig | null>(null);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [plansError, setPlansError] = useState('');

  const [selectedPlanId, setSelectedPlanId] = useState<string>(initialPlanId || '');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');

  // Checkout form state
  const [subscriberName, setSubscriberName] = useState('');
  const [email, setEmail] = useState('');
  const [gcashMobile, setGcashMobile] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [targetPageSlug, setTargetPageSlug] = useState(initialPageSlug || '');
  const [gcashReference, setGcashReference] = useState('');
  const [receiptDataUrl, setReceiptDataUrl] = useState('');
  const [receiptName, setReceiptName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [copiedNumber, setCopiedNumber] = useState(false);

  const [createdResult, setCreatedResult] = useState<{
    subscription: SubscriptionRecord;
    payment: PaymentRecord;
  } | null>(null);

  // Tracker / Lookup state
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupRef, setLookupRef] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [trackedRecord, setTrackedRecord] = useState<{
    subscription: SubscriptionRecord;
    payments: PaymentRecord[];
    plan?: SubscriptionPlan;
  } | null>(null);

  // Renewal payment state
  const [renewOpen, setRenewOpen] = useState(false);
  const [renewCycle, setRenewCycle] = useState<BillingCycle>('monthly');
  const [renewMobile, setRenewMobile] = useState('');
  const [renewRef, setRenewRef] = useState('');
  const [renewReceiptDataUrl, setRenewReceiptDataUrl] = useState('');
  const [renewReceiptName, setRenewReceiptName] = useState('');
  const [renewSubmitting, setRenewSubmitting] = useState(false);
  const [renewError, setRenewError] = useState('');
  const [renewNotice, setRenewNotice] = useState('');

  useEffect(() => {
    document.title = 'Subscribe with GCash — Fieldcraft Studio';
    let active = true;
    fetch('/api/subscriptions/plans')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed to load plans'))))
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data.plans) ? (data.plans as SubscriptionPlan[]) : [];
        setPlans(list);
        if (data.gcashConfig) {
          setGcashConfig(data.gcashConfig);
        }
        const preferred =
          list.find((p) => p.id === initialPlanId) ||
          list.find((p) => p.featured) ||
          list[0];
        if (preferred) {
          setSelectedPlanId(preferred.id);
        }
      })
      .catch((err) => {
        if (active) {
          setPlansError(err instanceof Error ? err.message : 'Unable to load subscription plans.');
        }
      })
      .finally(() => {
        if (active) setLoadingPlans(false);
      });
    return () => {
      active = false;
    };
  }, [initialPlanId]);

  const selectedPlan = useMemo(
    () => plans.find((p) => p.id === selectedPlanId) || plans[0] || null,
    [plans, selectedPlanId]
  );

  const amountDue = useMemo(() => {
    if (!selectedPlan) return 0;
    return billingCycle === 'annual'
      ? selectedPlan.annualPricePhp
      : selectedPlan.monthlyPricePhp;
  }, [selectedPlan, billingCycle]);

  async function handleReceiptFile(file: File | undefined, target: 'new' | 'renew') {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      const msg = 'Receipt screenshot must be 2 MB or smaller.';
      if (target === 'new') setSubmitError(msg);
      else setRenewError(msg);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (target === 'new') {
        setReceiptDataUrl(dataUrl);
        setReceiptName(file.name);
        setSubmitError('');
      } else {
        setRenewReceiptDataUrl(dataUrl);
        setRenewReceiptName(file.name);
        setRenewError('');
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleCopyGcashNumber() {
    if (!gcashConfig?.gcashNumber) return;
    try {
      await navigator.clipboard.writeText(gcashConfig.gcashNumber.replace(/\s+/g, ''));
      setCopiedNumber(true);
      setTimeout(() => setCopiedNumber(false), 1800);
    } catch {
      // ignore clipboard errors gracefully
    }
  }

  async function handleSubscribeSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedPlan) return;
    setSubmitError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/subscriptions/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscriberName: subscriberName.trim(),
          email: email.trim(),
          gcashMobile: gcashMobile.trim(),
          businessName: businessName.trim(),
          targetPageSlug: targetPageSlug || undefined,
          planId: selectedPlan.id,
          billingCycle,
          gcashReference: gcashReference.trim(),
          receiptDataUrl: receiptDataUrl || undefined,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.error || 'Could not submit subscription.');
      }

      setCreatedResult(body);
      setLookupEmail(body.subscription.email);
      setLookupRef(body.subscription.id);
      setTrackedRecord({
        subscription: body.subscription,
        payments: [body.payment],
        plan: selectedPlan,
      });
      setGcashReference('');
      setReceiptDataUrl('');
      setReceiptName('');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Subscription submission failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function runLookup(targetEmail: string, targetRef: string) {
    setLookupLoading(true);
    setLookupError('');
    try {
      const res = await fetch('/api/subscriptions/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: targetEmail.trim(),
          reference: targetRef.trim(),
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.error || 'Matching subscription record not found.');
      }
      setTrackedRecord(body);
      setRenewMobile(body.subscription.gcashMobile || '');
      setRenewCycle(body.subscription.billingCycle || 'monthly');
    } catch (err) {
      setTrackedRecord(null);
      setLookupError(err instanceof Error ? err.message : 'Lookup failed.');
    } finally {
      setLookupLoading(false);
    }
  }

  function handleLookupSubmit(e: FormEvent) {
    e.preventDefault();
    runLookup(lookupEmail, lookupRef);
  }

  async function handleRenewSubmit(e: FormEvent) {
    e.preventDefault();
    if (!trackedRecord) return;
    setRenewError('');
    setRenewNotice('');
    setRenewSubmitting(true);
    try {
      const res = await fetch('/api/subscriptions/renew', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscriptionId: trackedRecord.subscription.id,
          email: trackedRecord.subscription.email,
          billingCycle: renewCycle,
          gcashMobile: renewMobile.trim(),
          gcashReference: renewRef.trim(),
          receiptDataUrl: renewReceiptDataUrl || undefined,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.error || 'Renewal payment failed.');
      }
      setRenewRef('');
      setRenewReceiptDataUrl('');
      setRenewReceiptName('');
      setRenewOpen(false);
      setRenewNotice(
        `Renewal payment ${body.payment.id} (${body.payment.gcashReference}) recorded for verification.`
      );
      await runLookup(trackedRecord.subscription.email, trackedRecord.subscription.id);
    } catch (err) {
      setRenewError(err instanceof Error ? err.message : 'Renewal submission failed.');
    } finally {
      setRenewSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F5F4] text-stone-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
        {/* Header Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-stone-200 pb-8">
          <div className="lg:col-span-8 space-y-3">
            <p className="text-xs sm:text-sm font-medium text-[#007DFE]">
              GCash Direct Checkout · Instant Receipt Reference · Multi-Domain Plans
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-balance">
              Subscribe to a Fieldcraft Studio plan and pay via GCash
            </h1>
            <p className="text-base text-stone-600 max-w-2xl leading-relaxed">
              Select a monthly or annual plan for your client landing pages and custom domains, send payment via GCash QR or mobile number, and track every payment record in real time.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-2">
            <div className="inline-flex items-center p-1 bg-stone-200/80 rounded-lg">
              <button
                type="button"
                onClick={() => setActiveTab('subscribe')}
                className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'subscribe'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Subscribe to Plan
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('track')}
                className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'track'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Track Payments
              </button>
            </div>
          </div>
        </section>

        {activeTab === 'subscribe' ? (
          <div className="space-y-8">
            {createdResult && (
              <section className="rounded-xl border border-emerald-300 bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>GCash Payment Submitted</span>
                    </div>
                    <h2 className="font-display text-2xl font-bold text-stone-900">
                      Subscription {createdResult.subscription.id} Registered
                    </h2>
                    <p className="text-sm text-stone-600">
                      Save your Subscription ID or GCash Reference Number to monitor payment verification and renewal history anytime.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveTab('track')}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1E3A8A] text-white text-xs font-semibold hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
                    >
                      <span>View Payment Ledger</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCreatedResult(null)}
                      className="px-3.5 py-2 rounded-lg border border-stone-200 text-xs font-medium text-stone-700 hover:bg-stone-50 whitespace-nowrap shrink-0"
                    >
                      New Subscription
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                  <div>
                    <p className="text-xs text-stone-500">Subscription ID</p>
                    <p className="font-mono text-sm font-bold text-stone-900 tabular-nums mt-0.5">
                      {createdResult.subscription.id}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-stone-500">GCash Reference #</p>
                    <p className="font-mono text-sm font-bold text-stone-900 tabular-nums mt-0.5">
                      {createdResult.payment.gcashReference}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-stone-500">Amount Submitted</p>
                    <p className="font-mono text-sm font-bold text-stone-900 tabular-nums mt-0.5">
                      {formatPhp(createdResult.payment.amountPhp)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-stone-500">Verification Status</p>
                    <div className="mt-1">
                      <PaymentStatusText status={createdResult.payment.status} />
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Plan Selection + Billing Toggle */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left 7 cols: Plan Selector */}
              <div className="lg:col-span-7 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-stone-900">
                      01. Choose Subscription Plan
                    </h2>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Live plan tiers synced from the Admin Dashboard.
                    </p>
                  </div>

                  <div className="inline-flex items-center p-1 bg-stone-200/80 rounded-lg self-start">
                    <button
                      type="button"
                      onClick={() => setBillingCycle('monthly')}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        billingCycle === 'monthly'
                          ? 'bg-white text-stone-900 shadow-xs'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      Monthly
                    </button>
                    <button
                      type="button"
                      onClick={() => setBillingCycle('annual')}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        billingCycle === 'annual'
                          ? 'bg-white text-stone-900 shadow-xs'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      Annual (2 Mos Free)
                    </button>
                  </div>
                </div>

                {loadingPlans ? (
                  <div className="space-y-4">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="h-44 rounded-xl bg-stone-200 animate-pulse" />
                    ))}
                  </div>
                ) : plansError ? (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                    {plansError}
                  </div>
                ) : plans.length === 0 ? (
                  <div className="rounded-xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-600">
                    No active subscription plans are currently published.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {plans.map((plan) => {
                      const isSelected = selectedPlan?.id === plan.id;
                      const price =
                        billingCycle === 'annual'
                          ? plan.annualPricePhp
                          : plan.monthlyPricePhp;
                      const annualSavings =
                        plan.monthlyPricePhp * 12 - plan.annualPricePhp;

                      return (
                        <button
                          key={plan.id}
                          type="button"
                          onClick={() => setSelectedPlanId(plan.id)}
                          className={`w-full text-left rounded-xl border p-5 sm:p-6 transition-colors ${
                            isSelected
                              ? 'border-[#1E3A8A] bg-white ring-1 ring-[#1E3A8A]'
                              : 'border-stone-200 bg-white hover:border-stone-400'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                            <div className="space-y-1.5">
                              <div className="flex items-center gap-2 text-xs text-stone-500">
                                <span className="font-medium text-stone-700">
                                  {plan.audience}
                                </span>
                                {plan.badge && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-semibold text-[#1E3A8A]">
                                      {plan.badge}
                                    </span>
                                  </>
                                )}
                              </div>
                              <h3 className="font-display text-lg font-bold text-stone-900">
                                {plan.name}
                              </h3>
                              <p className="text-sm text-stone-600 leading-relaxed max-w-xl">
                                {plan.tagline}
                              </p>
                            </div>

                            <div className="sm:text-right shrink-0 tabular-nums">
                              <div className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
                                {formatPhp(price)}
                              </div>
                              <p className="text-xs text-stone-500">
                                {billingCycle === 'annual' ? 'per year' : 'per month'}
                              </p>
                              {billingCycle === 'annual' && annualSavings > 0 && (
                                <p className="text-xs font-medium text-emerald-700 mt-0.5">
                                  Save {formatPhp(annualSavings)}/yr
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="mt-4 pt-4 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-stone-600">
                            {plan.features.map((feat, idx) => (
                              <div key={`${plan.id}-f-${idx}`} className="flex items-start gap-2">
                                <Check className="w-3.5 h-3.5 text-[#1E3A8A] shrink-0 mt-0.5" />
                                <span>{feat}</span>
                              </div>
                            ))}
                          </div>

                          <div className="mt-4 flex items-center justify-between text-xs text-stone-500 tabular-nums">
                            <span>
                              Up to {plan.maxPages} {plan.maxPages === 1 ? 'page' : 'pages'} · {plan.maxDomains}{' '}
                              {plan.maxDomains === 1 ? 'custom domain' : 'custom domains'}
                            </span>
                            <span
                              className={`font-semibold ${
                                isSelected ? 'text-[#1E3A8A]' : 'text-stone-700'
                              }`}
                            >
                              {isSelected ? 'Selected Plan' : plan.ctaLabel}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right 5 cols: GCash Payment Checkout */}
              <div className="lg:col-span-5 space-y-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-stone-900">
                    02. Pay with GCash
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Send exact payment via GCash and enter your reference number below.
                  </p>
                </div>

                {/* GCash Merchant Card */}
                <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
                  <div className="bg-[#007DFE] text-white px-5 py-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4 shrink-0" />
                      <span className="font-display text-sm font-bold tracking-tight">
                        GCash Merchant Payment
                      </span>
                    </div>
                    <span className="font-mono text-sm font-bold tabular-nums">
                      {formatPhp(amountDue)}
                    </span>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row items-center gap-5">
                      {gcashConfig?.qrImageUrl ? (
                        <div className="w-40 h-40 rounded-xl border border-stone-200 overflow-hidden shrink-0 bg-white">
                          <ResilientImage
                            src={gcashConfig.qrImageUrl}
                            alt="GCash QR Code"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="shrink-0">
                          <GcashQrMatrixSvg
                            payload={`GCASH|${gcashConfig?.gcashNumber || '09178425510'}|${selectedPlan?.id || 'plan'}|${amountDue}`}
                          />
                        </div>
                      )}

                      <div className="space-y-2.5 flex-1 min-w-0 text-center sm:text-left">
                        <div>
                          <p className="text-xs text-stone-500">GCash Account Name</p>
                          <p className="text-sm font-semibold text-stone-900 truncate">
                            {gcashConfig?.merchantName || 'Fieldcraft Studio PH'}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-stone-500">GCash Mobile Number</p>
                          <div className="flex items-center justify-center sm:justify-start gap-2 mt-0.5">
                            <span className="font-mono text-base font-bold text-stone-900 tabular-nums">
                              {gcashConfig?.gcashNumber || '0917 842 5510'}
                            </span>
                            <button
                              type="button"
                              onClick={handleCopyGcashNumber}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-stone-200 text-[11px] font-medium text-stone-700 hover:bg-stone-50 whitespace-nowrap shrink-0"
                            >
                              {copiedNumber ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-700" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-stone-500 leading-relaxed">
                          {gcashConfig?.instructions}
                        </p>
                      </div>
                    </div>

                    {/* Checkout Form */}
                    <form onSubmit={handleSubscribeSubmit} className="space-y-3.5 pt-4 border-t border-stone-200">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-stone-700">
                            Full Name *
                          </span>
                          <input
                            type="text"
                            required
                            value={subscriberName}
                            onChange={(e) => setSubscriberName(e.target.value)}
                            placeholder="Juan Dela Cruz"
                            className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:border-[#1E3A8A]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-stone-700">
                            Email Address *
                          </span>
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@brand.com"
                            className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:border-[#1E3A8A]"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-stone-700">
                            Your GCash Mobile # *
                          </span>
                          <input
                            type="tel"
                            required
                            value={gcashMobile}
                            onChange={(e) => setGcashMobile(e.target.value)}
                            placeholder="09171234567"
                            className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1E3A8A]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-stone-700">
                            Business / Brand Name *
                          </span>
                          <input
                            type="text"
                            required
                            value={businessName}
                            onChange={(e) => setBusinessName(e.target.value)}
                            placeholder="Alderbrook Clinic"
                            className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:border-[#1E3A8A]"
                          />
                        </label>
                      </div>

                      {pages.length > 0 && (
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-stone-700">
                            Target Landing Page (Optional)
                          </span>
                          <select
                            value={targetPageSlug}
                            onChange={(e) => setTargetPageSlug(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm focus:outline-none focus:border-[#1E3A8A]"
                          >
                            <option value="">General Studio Subscription</option>
                            {pages.map((p) => (
                              <option key={p.slug} value={p.slug}>
                                {p.name} (/p/{p.slug})
                              </option>
                            ))}
                          </select>
                        </label>
                      )}

                      <label className="block space-y-1">
                        <span className="text-xs font-medium text-stone-700">
                          GCash Reference Number *
                        </span>
                        <input
                          type="text"
                          required
                          value={gcashReference}
                          onChange={(e) => setGcashReference(e.target.value)}
                          placeholder="e.g., 4019 8827 31042"
                          className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm font-mono uppercase tabular-nums focus:outline-none focus:border-[#007DFE]"
                        />
                        <span className="block text-[11px] text-stone-500">
                          Found on your GCash confirmation receipt (8–24 alphanumeric characters).
                        </span>
                      </label>

                      <div className="space-y-1.5">
                        <span className="block text-xs font-medium text-stone-700">
                          GCash Receipt Screenshot (Optional, max 2 MB)
                        </span>
                        <label className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg border border-dashed border-stone-300 hover:border-stone-400 bg-stone-50 cursor-pointer text-xs text-stone-600">
                          <span className="flex items-center gap-2 truncate">
                            <Upload className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">
                              {receiptName || 'Attach PNG, JPG, or WebP receipt'}
                            </span>
                          </span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) => handleReceiptFile(e.target.files?.[0], 'new')}
                          />
                          {receiptDataUrl && (
                            <span className="text-emerald-700 font-medium shrink-0">
                              Attached
                            </span>
                          )}
                        </label>
                      </div>

                      {submitError && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                          {submitError}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={submitting || !selectedPlan}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#007DFE] hover:bg-[#0066D1] disabled:opacity-50 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                      >
                        <CreditCard className="w-4 h-4 shrink-0" />
                        <span>
                          {submitting
                            ? 'Submitting GCash Payment...'
                            : `Submit GCash Payment · ${formatPhp(amountDue)}`}
                        </span>
                      </button>

                      <p className="flex items-center justify-center gap-1.5 text-[11px] text-stone-500 pt-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        <span>Plan totals are verified server-side against active admin pricing.</span>
                      </p>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Track My Subscription & Payment Records Tab */
          <div className="space-y-8">
            <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-5">
              <div className="space-y-1">
                <h2 className="font-display text-xl font-bold text-stone-900">
                  Track Subscription &amp; GCash Payment Records
                </h2>
                <p className="text-sm text-stone-600">
                  Enter your subscriber email and either your Subscription ID (e.g. SUB-48291A) or any GCash Reference Number to inspect live verification status and payment history.
                </p>
              </div>

              <form onSubmit={handleLookupSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <label className="block space-y-1 sm:col-span-5">
                  <span className="text-xs font-medium text-stone-700">Subscriber Email</span>
                  <input
                    type="email"
                    required
                    value={lookupEmail}
                    onChange={(e) => setLookupEmail(e.target.value)}
                    placeholder="you@brand.com"
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:border-[#1E3A8A]"
                  />
                </label>
                <label className="block space-y-1 sm:col-span-5">
                  <span className="text-xs font-medium text-stone-700">
                    Subscription ID or GCash Reference #
                  </span>
                  <input
                    type="text"
                    required
                    value={lookupRef}
                    onChange={(e) => setLookupRef(e.target.value)}
                    placeholder="SUB-48291A or 4019882731042"
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm font-mono uppercase tabular-nums focus:outline-none focus:border-[#1E3A8A]"
                  />
                </label>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={lookupLoading}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#1E3A8A] hover:bg-[#1E40AF] text-white text-sm font-semibold whitespace-nowrap"
                  >
                    <Search className="w-4 h-4 shrink-0" />
                    <span>{lookupLoading ? 'Searching...' : 'Find'}</span>
                  </button>
                </div>
              </form>

              {lookupError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                  {lookupError}
                </div>
              )}

              {renewNotice && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
                  {renewNotice}
                </div>
              )}
            </section>

            {trackedRecord ? (
              <div className="space-y-6">
                {/* Active Subscription Summary */}
                <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-stone-500">
                        <span className="font-mono font-semibold text-stone-700">
                          {trackedRecord.subscription.id}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{trackedRecord.subscription.businessName}</span>
                      </div>
                      <h3 className="font-display text-2xl font-bold text-stone-900">
                        {trackedRecord.subscription.planName}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <SubscriptionStatusText status={trackedRecord.subscription.status} />
                      <button
                        type="button"
                        onClick={() => setRenewOpen((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#007DFE] hover:bg-[#0066D1] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                      >
                        <QrCode className="w-3.5 h-3.5 shrink-0" />
                        <span>{renewOpen ? 'Close Renewal Form' : 'Submit Renewal Payment'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-sm">
                    <div>
                      <p className="text-xs text-stone-500">Subscriber</p>
                      <p className="font-medium text-stone-900 mt-0.5">
                        {trackedRecord.subscription.subscriberName}
                      </p>
                      <p className="text-xs text-stone-500 truncate">
                        {trackedRecord.subscription.email}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-stone-500">Plan Rate</p>
                      <p className="font-mono font-bold text-stone-900 tabular-nums mt-0.5">
                        {formatPhp(trackedRecord.subscription.amountPhp)}
                      </p>
                      <p className="text-xs text-stone-500 capitalize">
                        {trackedRecord.subscription.billingCycle} billing
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-stone-500">Current Period</p>
                      <p className="font-medium text-stone-900 tabular-nums mt-0.5">
                        {formatDateLabel(trackedRecord.subscription.currentPeriodStart)} –{' '}
                        {formatDateLabel(trackedRecord.subscription.currentPeriodEnd)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-stone-500">Plan Allowance</p>
                      <p className="font-medium text-stone-900 tabular-nums mt-0.5">
                        {trackedRecord.plan
                          ? `${trackedRecord.plan.maxPages} pages · ${trackedRecord.plan.maxDomains} domains`
                          : 'Active plan tier'}
                      </p>
                    </div>
                  </div>

                  {renewOpen && (
                    <form
                      onSubmit={handleRenewSubmit}
                      className="pt-5 border-t border-stone-200 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <h4 className="text-sm font-semibold text-stone-900">
                          Record Renewal GCash Payment
                        </h4>
                        <span className="text-xs text-stone-500 font-mono tabular-nums">
                          Send to {gcashConfig?.merchantName || 'Fieldcraft Studio PH'} ·{' '}
                          {gcashConfig?.gcashNumber || '0917 842 5510'}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-stone-700">Billing Cycle</span>
                          <select
                            value={renewCycle}
                            onChange={(e) =>
                              setRenewCycle(e.target.value === 'annual' ? 'annual' : 'monthly')
                            }
                            className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm"
                          >
                            <option value="monthly">
                              Monthly ({formatPhp(trackedRecord.plan?.monthlyPricePhp ?? trackedRecord.subscription.amountPhp)})
                            </option>
                            <option value="annual">
                              Annual ({formatPhp(trackedRecord.plan?.annualPricePhp ?? trackedRecord.subscription.amountPhp * 10)})
                            </option>
                          </select>
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-stone-700">GCash Mobile #</span>
                          <input
                            type="tel"
                            required
                            value={renewMobile}
                            onChange={(e) => setRenewMobile(e.target.value)}
                            placeholder="09171234567"
                            className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm font-mono tabular-nums"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-stone-700">
                            New GCash Ref #
                          </span>
                          <input
                            type="text"
                            required
                            value={renewRef}
                            onChange={(e) => setRenewRef(e.target.value)}
                            placeholder="4019991122334"
                            className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm font-mono uppercase tabular-nums"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-stone-700">
                            Receipt (Optional)
                          </span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) => handleReceiptFile(e.target.files?.[0], 'renew')}
                            className="w-full text-xs text-stone-600 file:mr-2 file:py-1.5 file:px-2.5 file:rounded-md file:border file:border-stone-300 file:text-xs file:bg-white"
                          />
                          {renewReceiptName && (
                            <span className="text-[11px] text-emerald-700">{renewReceiptName}</span>
                          )}
                        </label>
                      </div>
                      {renewError && (
                        <p className="text-xs text-red-700">{renewError}</p>
                      )}
                      <button
                        type="submit"
                        disabled={renewSubmitting}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#007DFE] hover:bg-[#0066D1] text-white text-xs font-semibold whitespace-nowrap"
                      >
                        <span>
                          {renewSubmitting ? 'Submitting...' : 'Submit Renewal GCash Payment'}
                        </span>
                      </button>
                    </form>
                  )}
                </section>

                {/* Payment History Table */}
                <section className="rounded-xl border border-stone-200 bg-white overflow-hidden">
                  <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-stone-900">
                      Payment Records ({trackedRecord.payments.length})
                    </h3>
                    <span className="text-xs text-stone-500">All amounts in PHP</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-stone-200 bg-stone-50 text-xs font-semibold text-stone-600">
                          <th className="py-3 px-4">Payment ID</th>
                          <th className="py-3 px-4">Date</th>
                          <th className="py-3 px-4">Cycle</th>
                          <th className="py-3 px-4">GCash Ref #</th>
                          <th className="py-3 px-4">GCash Mobile</th>
                          <th className="py-3 px-4 text-right">Amount</th>
                          <th className="py-3 px-4">Receipt</th>
                          <th className="py-3 px-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {trackedRecord.payments.map((pay) => (
                          <tr key={pay.id} className="hover:bg-stone-50/70">
                            <td className="py-3 px-4 font-mono text-xs font-semibold text-stone-900 tabular-nums">
                              {pay.id}
                            </td>
                            <td className="py-3 px-4 text-xs text-stone-600 tabular-nums whitespace-nowrap">
                              {formatDateLabel(pay.paidAt)}
                            </td>
                            <td className="py-3 px-4 text-xs capitalize text-stone-700">
                              {pay.billingCycle}
                            </td>
                            <td className="py-3 px-4 font-mono text-xs text-stone-900 tabular-nums">
                              {pay.gcashReference}
                            </td>
                            <td className="py-3 px-4 font-mono text-xs text-stone-600 tabular-nums">
                              {pay.gcashMobile}
                            </td>
                            <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-stone-900 tabular-nums">
                              {formatPhp(pay.amountPhp)}
                            </td>
                            <td className="py-3 px-4 text-xs">
                              {pay.receiptUrl ? (
                                <a
                                  href={pay.receiptUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[#1E3A8A] hover:underline"
                                >
                                  <FileImage className="w-3.5 h-3.5" />
                                  <span>View</span>
                                </a>
                              ) : (
                                <span className="text-stone-400">—</span>
                              )}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <PaymentStatusText status={pay.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            ) : (
              <section className="rounded-xl border border-stone-200 bg-white p-10 text-center space-y-3">
                <p className="text-sm font-medium text-stone-800">
                  No active lookup loaded yet
                </p>
                <p className="text-xs text-stone-500 max-w-md mx-auto">
                  Enter your subscriber email and Subscription ID or GCash Reference Number above, or subscribe to a plan to generate a new tracking ID.
                </p>
                <div className="pt-1 flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('subscribe')}
                    className="px-4 py-2 rounded-lg bg-[#1E3A8A] text-white text-xs font-semibold hover:bg-[#1E40AF] whitespace-nowrap"
                  >
                    Choose a Plan
                  </button>
                  <button
                    type="button"
                    onClick={onBackHome}
                    className="px-4 py-2 rounded-lg border border-stone-200 text-xs font-medium text-stone-700 hover:bg-stone-50 whitespace-nowrap"
                  >
                    Back to Showcase
                  </button>
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
