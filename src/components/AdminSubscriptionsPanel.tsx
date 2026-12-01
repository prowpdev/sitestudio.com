import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileImage,
  Plus,
  RefreshCw,
  Save,
  Search,
  Smartphone,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import type {
  GcashMerchantConfig,
  PaymentRecord,
  PaymentStatus,
  SubscriptionAdminSummary,
  SubscriptionPlan,
  SubscriptionRecord,
  SubscriptionStatus,
} from '../types/subscription';
import { ResilientImage } from './ResilientImage';

interface AdminSubscriptionsPanelProps {
  authToken: string;
  onUnauthorized: () => void;
  onOpenSubscribePage: () => void;
}

type SubAdminTab = 'payments' | 'plans' | 'subscribers';

function formatPhp(amount: number): string {
  return `₱${Number(amount || 0).toLocaleString('en-PH')}`;
}

function formatDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function PaymentStateLabel({ status }: { status: PaymentStatus }) {
  switch (status) {
    case 'verified':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>Verified</span>
        </span>
      );
    case 'pending':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>Pending</span>
        </span>
      );
    case 'rejected':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 shrink-0" />
          <span>Rejected</span>
        </span>
      );
    case 'refunded':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 whitespace-nowrap">
          <RefreshCw className="w-3.5 h-3.5 shrink-0" />
          <span>Refunded</span>
        </span>
      );
  }
}

export function AdminSubscriptionsPanel({
  authToken,
  onUnauthorized,
  onOpenSubscribePage,
}: AdminSubscriptionsPanelProps) {
  const [tab, setTab] = useState<SubAdminTab>('payments');
  const [summary, setSummary] = useState<SubscriptionAdminSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Filters
  const [paymentSearch, setPaymentSearch] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<'all' | PaymentStatus>('all');
  const [subSearch, setSubSearch] = useState('');
  const [subStatusFilter, setSubStatusFilter] = useState<'all' | SubscriptionStatus>('all');
  const [busyPaymentId, setBusyPaymentId] = useState<string | null>(null);
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState<string | null>(null);

  // Plan Editor State
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [isCreatingPlan, setIsCreatingPlan] = useState(false);
  const [planDraft, setPlanDraft] = useState<{
    id: string;
    name: string;
    audience: string;
    tagline: string;
    monthlyPricePhp: number;
    annualPricePhp: number;
    maxPages: number;
    maxDomains: number;
    featuresText: string;
    badge: string;
    featured: boolean;
    active: boolean;
    ctaLabel: string;
    sortOrder: number;
  } | null>(null);
  const [savingPlan, setSavingPlan] = useState(false);

  // GCash Config State
  const [gcashDraft, setGcashDraft] = useState<GcashMerchantConfig>({
    merchantName: '',
    gcashNumber: '',
    qrImageUrl: '',
    instructions: '',
    updatedAt: '',
  });
  const [savingGcash, setSavingGcash] = useState(false);
  const [uploadingQr, setUploadingQr] = useState(false);

  const hydratePlanDraft = useCallback((plan: SubscriptionPlan) => {
    setIsCreatingPlan(false);
    setSelectedPlanId(plan.id);
    setPlanDraft({
      id: plan.id,
      name: plan.name,
      audience: plan.audience,
      tagline: plan.tagline,
      monthlyPricePhp: plan.monthlyPricePhp,
      annualPricePhp: plan.annualPricePhp,
      maxPages: plan.maxPages,
      maxDomains: plan.maxDomains,
      featuresText: plan.features.join('\n'),
      badge: plan.badge || '',
      featured: Boolean(plan.featured),
      active: plan.active,
      ctaLabel: plan.ctaLabel,
      sortOrder: plan.sortOrder,
    });
  }, []);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/subscriptions', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) {
        throw new Error('Failed to load subscriptions and payment records.');
      }
      const data = (await res.json()) as SubscriptionAdminSummary;
      setSummary(data);
      setGcashDraft({
        ...data.gcashConfig,
        qrImageUrl: data.gcashConfig.qrImageUrl || '',
      });
      if (data.plans.length > 0 && !isCreatingPlan) {
        const current =
          data.plans.find((p) => p.id === selectedPlanId) || data.plans[0];
        hydratePlanDraft(current);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load subscription data.');
    } finally {
      setLoading(false);
    }
  }, [authToken, onUnauthorized, isCreatingPlan, selectedPlanId, hydratePlanDraft]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const filteredPayments = useMemo(() => {
    if (!summary) return [];
    const q = paymentSearch.trim().toLowerCase();
    return summary.payments.filter((p) => {
      const matchesStatus =
        paymentStatusFilter === 'all' || p.status === paymentStatusFilter;
      const matchesQuery =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.subscriptionId.toLowerCase().includes(q) ||
        p.subscriberName.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.gcashReference.toLowerCase().includes(q) ||
        p.gcashMobile.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [summary, paymentSearch, paymentStatusFilter]);

  const filteredSubscriptions = useMemo(() => {
    if (!summary) return [];
    const q = subSearch.trim().toLowerCase();
    return summary.subscriptions.filter((s) => {
      const matchesStatus =
        subStatusFilter === 'all' || s.status === subStatusFilter;
      const matchesQuery =
        !q ||
        s.id.toLowerCase().includes(q) ||
        s.subscriberName.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.businessName.toLowerCase().includes(q) ||
        s.planName.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [summary, subSearch, subStatusFilter]);

  async function handlePaymentAction(payment: PaymentRecord, nextStatus: PaymentStatus) {
    setBusyPaymentId(payment.id);
    setError('');
    setNotice('');
    try {
      const res = await fetch(
        `/api/admin/subscriptions/payments/${encodeURIComponent(payment.id)}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            status: nextStatus,
            notes:
              nextStatus === 'verified'
                ? `GCash Ref #${payment.gcashReference} verified by admin.`
                : nextStatus === 'rejected'
                ? `GCash Ref #${payment.gcashReference} could not be matched.`
                : `Marked ${nextStatus} by admin.`,
          }),
        }
      );
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.error || 'Could not update payment status.');
      }
      setNotice(
        `Payment ${payment.id} marked ${nextStatus}${
          nextStatus === 'verified' ? ' and subscriber plan activated.' : '.'
        }`
      );
      await loadSummary();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment status update failed.');
    } finally {
      setBusyPaymentId(null);
    }
  }

  async function handleSubscriptionStatusChange(
    sub: SubscriptionRecord,
    status: SubscriptionStatus
  ) {
    setError('');
    setNotice('');
    try {
      const res = await fetch(
        `/api/admin/subscriptions/records/${encodeURIComponent(sub.id)}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ status }),
        }
      );
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.error || 'Could not update subscription.');
      }
      setNotice(`Subscription ${sub.id} updated to ${status.replace('_', ' ')}.`);
      await loadSummary();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Subscription update failed.');
    }
  }

  function handleStartNewPlan() {
    setIsCreatingPlan(true);
    setSelectedPlanId('');
    setPlanDraft({
      id: '',
      name: '',
      audience: 'For hospitality & studio teams',
      tagline: 'Describe plan benefits and multi-domain publishing coverage.',
      monthlyPricePhp: 2490,
      annualPricePhp: 24900,
      maxPages: 3,
      maxDomains: 3,
      featuresText:
        '3 published landing pages\n3 custom domain mappings\nUnlimited cPanel ZIP builds',
      badge: '',
      featured: false,
      active: true,
      ctaLabel: 'Select Plan',
      sortOrder: (summary?.plans.length || 3) + 1,
    });
  }

  async function handleSavePlan(e: FormEvent) {
    e.preventDefault();
    if (!planDraft) return;
    setSavingPlan(true);
    setError('');
    setNotice('');
    try {
      const payload = {
        id: planDraft.id.trim() || planDraft.name.trim(),
        name: planDraft.name.trim(),
        audience: planDraft.audience.trim(),
        tagline: planDraft.tagline.trim(),
        monthlyPricePhp: Number(planDraft.monthlyPricePhp),
        annualPricePhp: Number(planDraft.annualPricePhp),
        maxPages: Number(planDraft.maxPages),
        maxDomains: Number(planDraft.maxDomains),
        features: planDraft.featuresText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        badge: planDraft.badge.trim(),
        featured: planDraft.featured,
        active: planDraft.active,
        ctaLabel: planDraft.ctaLabel.trim() || 'Select Plan',
        sortOrder: Number(planDraft.sortOrder),
      };

      const url = isCreatingPlan
        ? '/api/admin/subscriptions/plans'
        : `/api/admin/subscriptions/plans/${encodeURIComponent(planDraft.id)}`;
      const method = isCreatingPlan ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.error || 'Could not save subscription plan.');
      }
      setIsCreatingPlan(false);
      setSelectedPlanId(body.id);
      setNotice(`Subscription plan "${body.name}" saved.`);
      await loadSummary();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Plan save failed.');
    } finally {
      setSavingPlan(false);
    }
  }

  async function handleDeletePlan(planId: string) {
    setError('');
    setNotice('');
    try {
      const res = await fetch(
        `/api/admin/subscriptions/plans/${encodeURIComponent(planId)}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${authToken}` },
        }
      );
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.error || 'Could not delete plan.');
      }
      setNotice(`Deleted plan "${planId}".`);
      setSelectedPlanId('');
      await loadSummary();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Plan deletion failed.');
    }
  }

  async function handleSaveGcash(e: FormEvent) {
    e.preventDefault();
    setSavingGcash(true);
    setError('');
    setNotice('');
    try {
      const res = await fetch('/api/admin/subscriptions/gcash', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          merchantName: gcashDraft.merchantName,
          gcashNumber: gcashDraft.gcashNumber,
          qrImageUrl: gcashDraft.qrImageUrl || '',
          instructions: gcashDraft.instructions,
        }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.error || 'Failed to save GCash merchant settings.');
      }
      setNotice('GCash merchant settings updated.');
      await loadSummary();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'GCash update failed.');
    } finally {
      setSavingGcash(false);
    }
  }

  async function handleQrUpload(file: File | undefined) {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError('QR image must be under 4 MB.');
      return;
    }
    setUploadingQr(true);
    setError('');
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read QR file.'));
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.url) {
        throw new Error(body.error || 'QR upload failed.');
      }
      setGcashDraft((prev) => ({ ...prev, qrImageUrl: body.url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'QR upload failed.');
    } finally {
      setUploadingQr(false);
    }
  }

  function handleExportCsv() {
    if (!summary || filteredPayments.length === 0) return;
    const escapeCell = (v: string | number) =>
      `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'Payment ID',
      'Subscription ID',
      'Paid At',
      'Subscriber Name',
      'Email',
      'Plan Name',
      'Billing Cycle',
      'Amount PHP',
      'GCash Mobile',
      'GCash Reference',
      'Status',
      'Verified At',
    ];
    const rows = filteredPayments.map((p) =>
      [
        p.id,
        p.subscriptionId,
        p.paidAt,
        p.subscriberName,
        p.email,
        p.planName,
        p.billingCycle,
        p.amountPhp,
        p.gcashMobile,
        p.gcashReference,
        p.status,
        p.verifiedAt || '',
      ]
        .map(escapeCell)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gcash-payment-records-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (loading && !summary) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-slate-200 animate-pulse" />
          ))}
        </div>
        <div className="h-96 rounded-xl bg-slate-200 animate-pulse" />
      </div>
    );
  }

  const metrics = summary?.metrics || {
    totalVerifiedRevenuePhp: 0,
    activeSubscriptions: 0,
    pendingPaymentsCount: 0,
    monthlyRecurringPhp: 0,
    totalSubscriptions: 0,
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Subscriptions &amp; GCash Payments
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Edit live subscription plans, configure your GCash merchant details, and verify subscriber payment records.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSubscribePage}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0"
          >
            <span>Open Subscribe Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={loadSummary}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </div>
      )}

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Verified GCash Revenue</p>
          <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {formatPhp(metrics.totalVerifiedRevenuePhp)}
          </p>
          <p className="text-xs text-slate-400 mt-1">Confirmed collections</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Monthly Recurring Value</p>
          <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {formatPhp(metrics.monthlyRecurringPhp)}
          </p>
          <p className="text-xs text-slate-400 mt-1">Normalized across cycles</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Active Subscribers</p>
          <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {metrics.activeSubscriptions}
          </p>
          <p className="text-xs text-slate-400 mt-1 tabular-nums">
            {metrics.totalSubscriptions} total records
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Pending GCash Checks</p>
          <p className="font-mono text-2xl font-bold text-amber-700 tabular-nums mt-1">
            {metrics.pendingPaymentsCount}
          </p>
          <p className="text-xs text-slate-400 mt-1">Awaiting verification</p>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/75 rounded-lg">
        {(
          [
            {
              id: 'payments',
              label: `Payment Records (${summary?.payments.length ?? 0})`,
            },
            {
              id: 'plans',
              label: `Plans & GCash Setup (${summary?.plans.length ?? 0})`,
            },
            {
              id: 'subscribers',
              label: `Subscribers (${summary?.subscriptions.length ?? 0})`,
            },
          ] as { id: SubAdminTab; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              tab === item.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PAYMENT RECORDS */}
      {tab === 'payments' && (
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-1 flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={paymentSearch}
                  onChange={(e) => setPaymentSearch(e.target.value)}
                  placeholder="Search GCash ref #, email, name..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-slate-400"
                />
              </div>

              <select
                value={paymentStatusFilter}
                onChange={(e) =>
                  setPaymentStatusFilter(e.target.value as 'all' | PaymentStatus)
                }
                className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending Verification</option>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredPayments.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>

          {filteredPayments.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <p className="text-sm font-medium text-slate-800">
                No GCash payment records match your current filter
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Payments submitted on the public Subscribe page appear here for reference verification and subscription activation.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onOpenSubscribePage}
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 whitespace-nowrap"
                >
                  Open Subscribe Page
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                    <th className="py-3 px-4">Payment</th>
                    <th className="py-3 px-4">Subscriber</th>
                    <th className="py-3 px-4">Plan &amp; Cycle</th>
                    <th className="py-3 px-4">GCash Ref #</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-4">Receipt</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPayments.map((pay) => (
                    <tr key={pay.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-mono font-semibold text-slate-900 tabular-nums">
                          {pay.id}
                        </div>
                        <div className="text-[11px] text-slate-500 tabular-nums">
                          {formatDate(pay.paidAt)}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{pay.subscriberName}</div>
                        <div className="text-[11px] text-slate-500">{pay.email}</div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-medium text-slate-900">{pay.planName}</div>
                        <div className="text-[11px] text-slate-500 capitalize">
                          {pay.billingCycle} · {pay.subscriptionId}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-mono font-semibold text-slate-900 tabular-nums">
                          {pay.gcashReference}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500 tabular-nums">
                          {pay.gcashMobile}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatPhp(pay.amountPhp)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {pay.receiptUrl ? (
                          <button
                            type="button"
                            onClick={() => setReceiptPreviewUrl(pay.receiptUrl!)}
                            className="inline-flex items-center gap-1 text-[#1E3A8A] font-medium hover:underline"
                          >
                            <FileImage className="w-3.5 h-3.5" />
                            <span>Inspect</span>
                          </button>
                        ) : (
                          <span className="text-slate-400">None</span>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <PaymentStateLabel status={pay.status} />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {pay.status !== 'verified' && (
                            <button
                              type="button"
                              disabled={busyPaymentId === pay.id}
                              onClick={() => handlePaymentAction(pay, 'verified')}
                              className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white font-semibold disabled:opacity-50"
                            >
                              Verify
                            </button>
                          )}
                          {pay.status === 'pending' && (
                            <button
                              type="button"
                              disabled={busyPaymentId === pay.id}
                              onClick={() => handlePaymentAction(pay, 'rejected')}
                              className="px-2.5 py-1 rounded border border-red-200 text-red-700 hover:bg-red-50 font-semibold disabled:opacity-50"
                            >
                              Reject
                            </button>
                          )}
                          {pay.status === 'verified' && (
                            <button
                              type="button"
                              disabled={busyPaymentId === pay.id}
                              onClick={() => handlePaymentAction(pay, 'refunded')}
                              className="px-2.5 py-1 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium disabled:opacity-50"
                            >
                              Mark Refunded
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: PLANS & GCASH SETTINGS */}
      {tab === 'plans' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left 7 cols: Subscription Plan Editor */}
          <section className="xl:col-span-7 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Subscription Plans
                </h2>
                <p className="text-xs text-slate-500">
                  Changes sync immediately to the public Subscribe checkout page.
                </p>
              </div>
              <button
                type="button"
                onClick={handleStartNewPlan}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Plan</span>
              </button>
            </div>

            {/* Plan Selector Strip */}
            <div className="flex flex-wrap gap-2">
              {(summary?.plans || []).map((p) => {
                const active = !isCreatingPlan && selectedPlanId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => hydratePlanDraft(p)}
                    className={`px-3 py-2 rounded-lg border text-left transition-colors ${
                      active
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-400'
                    }`}
                  >
                    <div className="text-xs font-semibold whitespace-nowrap">
                      {p.name}
                      {!p.active ? ' (Hidden)' : ''}
                    </div>
                    <div
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {formatPhp(p.monthlyPricePhp)}/mo · {formatPhp(p.annualPricePhp)}/yr
                    </div>
                  </button>
                );
              })}
            </div>

            {planDraft && (
              <form onSubmit={handleSavePlan} className="space-y-4 pt-2 border-t border-slate-100">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700">Plan Name *</span>
                    <input
                      type="text"
                      required
                      value={planDraft.name}
                      onChange={(e) =>
                        setPlanDraft((prev) => (prev ? { ...prev, name: e.target.value } : prev))
                      }
                      placeholder="Studio Multi-Domain"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700">
                      Plan ID {isCreatingPlan ? '(URL slug)' : '(locked)'}
                    </span>
                    <input
                      type="text"
                      disabled={!isCreatingPlan}
                      value={planDraft.id}
                      onChange={(e) =>
                        setPlanDraft((prev) =>
                          prev
                            ? {
                                ...prev,
                                id: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''),
                              }
                            : prev
                        )
                      }
                      placeholder="studio-growth"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono disabled:bg-slate-50 disabled:text-slate-500"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700">Target Audience</span>
                    <input
                      type="text"
                      value={planDraft.audience}
                      onChange={(e) =>
                        setPlanDraft((prev) =>
                          prev ? { ...prev, audience: e.target.value } : prev
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700">Badge (Optional)</span>
                    <input
                      type="text"
                      value={planDraft.badge}
                      onChange={(e) =>
                        setPlanDraft((prev) => (prev ? { ...prev, badge: e.target.value } : prev))
                      }
                      placeholder="Most Popular"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-700">Plan Tagline</span>
                  <textarea
                    rows={2}
                    value={planDraft.tagline}
                    onChange={(e) =>
                      setPlanDraft((prev) => (prev ? { ...prev, tagline: e.target.value } : prev))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700">Monthly (₱) *</span>
                    <input
                      type="number"
                      min={100}
                      required
                      value={planDraft.monthlyPricePhp}
                      onChange={(e) =>
                        setPlanDraft((prev) =>
                          prev ? { ...prev, monthlyPricePhp: Number(e.target.value) } : prev
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700">Annual (₱) *</span>
                    <input
                      type="number"
                      min={100}
                      required
                      value={planDraft.annualPricePhp}
                      onChange={(e) =>
                        setPlanDraft((prev) =>
                          prev ? { ...prev, annualPricePhp: Number(e.target.value) } : prev
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700">Max Pages</span>
                    <input
                      type="number"
                      min={1}
                      value={planDraft.maxPages}
                      onChange={(e) =>
                        setPlanDraft((prev) =>
                          prev ? { ...prev, maxPages: Number(e.target.value) } : prev
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700">Max Domains</span>
                    <input
                      type="number"
                      min={1}
                      value={planDraft.maxDomains}
                      onChange={(e) =>
                        setPlanDraft((prev) =>
                          prev ? { ...prev, maxDomains: Number(e.target.value) } : prev
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-700">
                    Included Features (one per line)
                  </span>
                  <textarea
                    rows={4}
                    value={planDraft.featuresText}
                    onChange={(e) =>
                      setPlanDraft((prev) =>
                        prev ? { ...prev, featuresText: e.target.value } : prev
                      )
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs leading-relaxed"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700">Button Label</span>
                    <input
                      type="text"
                      value={planDraft.ctaLabel}
                      onChange={(e) =>
                        setPlanDraft((prev) =>
                          prev ? { ...prev, ctaLabel: e.target.value } : prev
                        )
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                    />
                  </label>

                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer pt-4">
                    <input
                      type="checkbox"
                      checked={planDraft.featured}
                      onChange={(e) =>
                        setPlanDraft((prev) =>
                          prev ? { ...prev, featured: e.target.checked } : prev
                        )
                      }
                      className="rounded border-slate-300"
                    />
                    <span>Highlight as Recommended</span>
                  </label>

                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer pt-4">
                    <input
                      type="checkbox"
                      checked={planDraft.active}
                      onChange={(e) =>
                        setPlanDraft((prev) =>
                          prev ? { ...prev, active: e.target.checked } : prev
                        )
                      }
                      className="rounded border-slate-300"
                    />
                    <span>Published to Subscribers</span>
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200">
                  {!isCreatingPlan ? (
                    <button
                      type="button"
                      onClick={() => handleDeletePlan(planDraft.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Plan</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (summary?.plans[0]) hydratePlanDraft(summary.plans[0]);
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  )}

                  <button
                    type="submit"
                    disabled={savingPlan}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold whitespace-nowrap"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>
                      {savingPlan
                        ? 'Saving Plan...'
                        : isCreatingPlan
                        ? 'Create Plan'
                        : 'Save Plan Changes'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Right 5 cols: GCash Merchant Configuration */}
          <section className="xl:col-span-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-200 pb-4">
              <div className="w-8 h-8 rounded-lg bg-[#007DFE] text-white flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  GCash Receiving Account
                </h2>
                <p className="text-xs text-slate-500">
                  Shown directly to subscribers during GCash checkout.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveGcash} className="space-y-4">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700">
                  GCash Account / Merchant Name *
                </span>
                <input
                  type="text"
                  required
                  value={gcashDraft.merchantName}
                  onChange={(e) =>
                    setGcashDraft((prev) => ({ ...prev, merchantName: e.target.value }))
                  }
                  placeholder="Fieldcraft Studio PH"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700">
                  GCash Mobile Number *
                </span>
                <input
                  type="tel"
                  required
                  value={gcashDraft.gcashNumber}
                  onChange={(e) =>
                    setGcashDraft((prev) => ({ ...prev, gcashNumber: e.target.value }))
                  }
                  placeholder="0917 842 5510"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700">
                  Checkout Instructions
                </span>
                <textarea
                  rows={3}
                  value={gcashDraft.instructions}
                  onChange={(e) =>
                    setGcashDraft((prev) => ({ ...prev, instructions: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs leading-relaxed"
                />
              </label>

              <div className="space-y-2">
                <span className="block text-xs font-medium text-slate-700">
                  Custom GCash QR Code Image (Optional)
                </span>
                {gcashDraft.qrImageUrl ? (
                  <div className="flex items-center gap-3 p-2.5 rounded-lg border border-slate-200 bg-slate-50">
                    <div className="w-16 h-16 rounded border border-slate-200 bg-white overflow-hidden shrink-0">
                      <ResilientImage
                        src={gcashDraft.qrImageUrl}
                        alt="Uploaded GCash QR"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-700 truncate">
                        Custom QR active
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setGcashDraft((prev) => ({ ...prev, qrImageUrl: '' }))
                        }
                        className="text-xs text-red-700 hover:underline mt-1"
                      >
                        Revert to auto QR matrix
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border border-dashed border-slate-300 hover:border-slate-400 bg-slate-50 cursor-pointer text-xs text-slate-600">
                    <span className="flex items-center gap-2">
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingQr ? 'Uploading QR...' : 'Upload official GCash QR PNG/JPG'}
                      </span>
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => handleQrUpload(e.target.files?.[0])}
                    />
                  </label>
                )}
              </div>

              <button
                type="submit"
                disabled={savingGcash}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#007DFE] hover:bg-[#0066D1] disabled:opacity-50 text-white text-xs font-semibold"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingGcash ? 'Saving GCash Settings...' : 'Save GCash Settings'}</span>
              </button>
            </form>
          </section>
        </div>
      )}

      {/* TAB 3: SUBSCRIBERS */}
      {tab === 'subscribers' && (
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={subSearch}
                onChange={(e) => setSubSearch(e.target.value)}
                placeholder="Search subscriber, business, or ID..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-slate-400"
              />
            </div>

            <select
              value={subStatusFilter}
              onChange={(e) =>
                setSubStatusFilter(e.target.value as 'all' | SubscriptionStatus)
              }
              className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700"
            >
              <option value="all">All Subscribers</option>
              <option value="active">Active</option>
              <option value="pending_verification">Pending Verification</option>
              <option value="past_due">Past Due</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {filteredSubscriptions.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <p className="text-sm font-medium text-slate-800">
                No subscriber records found
              </p>
              <p className="text-xs text-slate-500">
                When users subscribe through the public GCash checkout page, their plan status and renewal window appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                    <th className="py-3 px-4">Sub ID</th>
                    <th className="py-3 px-4">Subscriber &amp; Business</th>
                    <th className="py-3 px-4">Plan</th>
                    <th className="py-3 px-4 text-right">Rate</th>
                    <th className="py-3 px-4">Period End</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSubscriptions.map((sub) => (
                    <tr key={sub.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {sub.id}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">
                          {sub.subscriberName} · {sub.businessName}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {sub.email} · {sub.gcashMobile}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-medium text-slate-900">{sub.planName}</div>
                        <div className="text-[11px] text-slate-500 capitalize">
                          {sub.billingCycle}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatPhp(sub.amountPhp)}
                      </td>
                      <td className="py-3 px-4 text-slate-600 tabular-nums whitespace-nowrap">
                        {formatDate(sub.currentPeriodEnd)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <select
                          value={sub.status}
                          onChange={(e) =>
                            handleSubscriptionStatusChange(
                              sub,
                              e.target.value as SubscriptionStatus
                            )
                          }
                          aria-label={`Subscription status for ${sub.id}`}
                          className="px-2.5 py-1 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-800"
                        >
                          <option value="pending_verification">Pending Verification</option>
                          <option value="active">Active</option>
                          <option value="past_due">Past Due</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Receipt Image Preview Modal */}
      {receiptPreviewUrl && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-900">
                GCash Payment Receipt Screenshot
              </span>
              <button
                type="button"
                onClick={() => setReceiptPreviewUrl(null)}
                className="p-1 text-slate-500 hover:text-slate-900"
                aria-label="Close receipt preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-slate-50 max-h-[75vh] overflow-auto flex justify-center">
              <ResilientImage
                src={receiptPreviewUrl}
                alt="GCash Payment Receipt"
                className="max-w-full max-h-[65vh] object-contain rounded-lg border border-slate-200 bg-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
