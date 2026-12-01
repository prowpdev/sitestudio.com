export type BillingCycle = 'monthly' | 'annual';

export type SubscriptionStatus =
  | 'pending_verification'
  | 'active'
  | 'past_due'
  | 'cancelled';

export type PaymentStatus = 'pending' | 'verified' | 'rejected' | 'refunded';

export interface SubscriptionPlan {
  id: string;
  name: string;
  audience: string;
  tagline: string;
  monthlyPricePhp: number;
  annualPricePhp: number;
  currency: 'PHP';
  maxPages: number;
  maxDomains: number;
  features: string[];
  badge?: string;
  featured?: boolean;
  active: boolean;
  ctaLabel: string;
  sortOrder: number;
  updatedAt: string;
}

export interface GcashMerchantConfig {
  merchantName: string;
  gcashNumber: string;
  qrImageUrl?: string;
  instructions: string;
  updatedAt: string;
}

export interface SubscriptionRecord {
  id: string;
  subscriberName: string;
  email: string;
  gcashMobile: string;
  businessName: string;
  targetPageSlug?: string;
  planId: string;
  planName: string;
  billingCycle: BillingCycle;
  amountPhp: number;
  status: SubscriptionStatus;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  latestPaymentId: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  subscriptionId: string;
  subscriberName: string;
  email: string;
  planId: string;
  planName: string;
  billingCycle: BillingCycle;
  amountPhp: number;
  paymentMethod: 'gcash';
  gcashMobile: string;
  gcashReference: string;
  receiptUrl?: string;
  status: PaymentStatus;
  notes?: string;
  paidAt: string;
  verifiedAt?: string;
  createdAt: string;
}

export interface SubscriptionMetrics {
  totalVerifiedRevenuePhp: number;
  activeSubscriptions: number;
  pendingPaymentsCount: number;
  monthlyRecurringPhp: number;
  totalSubscriptions: number;
}

export interface SubscriptionAdminSummary {
  plans: SubscriptionPlan[];
  gcashConfig: GcashMerchantConfig;
  subscriptions: SubscriptionRecord[];
  payments: PaymentRecord[];
  metrics: SubscriptionMetrics;
}
