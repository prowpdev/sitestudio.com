export type IndustryType =
  | 'clinic'
  | 'restaurant'
  | 'hotels'
  | 'resort'
  | 'catering'
  | 'massage'
  | 'spa'
  | 'cafe'
  | 'salon'
  | 'architecture'
  | 'fitness'
  | 'dental'
  | 'bakery'
  | 'realestate'
  | 'photography'
  | 'custom';

export type PaletteId =
  | 'alabaster-teal'
  | 'obsidian-amber'
  | 'stone-cobalt'
  | 'limestone-lagoon'
  | 'ivory-pine';

export interface PageTheme {
  palette: PaletteId;
  displayFont: 'sans' | 'serif';
}

export interface SeoConfig {
  title: string;
  description: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
  ogImage?: string;
  faviconUrl?: string;
  canonicalSlug: string;
  noIndex: boolean;
}

export type DeploymentStatus = 'not_exported' | 'exported' | 'needs_rebuild';

export interface ClientDomainRecord {
  id: string;
  domain: string;
  slug: string;
  isPrimary: boolean;
  cpanelConfigured: boolean;
  documentRoot?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PageDeploymentInfo {
  status: DeploymentStatus;
  lastExportedAt?: string;
  lastExportedDomain?: string;
  lastArchiveName?: string;
  lastAssetCount?: number;
  lastBundleSizeBytes?: number;
}

export interface DomainResolutionResult {
  status: 'builder' | 'resolved' | 'unknown_domain' | 'unpublished';
  hostname: string;
  slug?: string;
  domainRecord?: ClientDomainRecord;
  page?: PageDocument;
  message?: string;
}

export type LogoMarkStyle = 'monogram' | 'arch' | 'botanical' | 'grid' | 'crest';

export type SocialPlatform =
  | 'instagram'
  | 'facebook'
  | 'x'
  | 'linkedin'
  | 'youtube'
  | 'tiktok'
  | 'website';

export interface SocialLinkItem {
  platform: SocialPlatform;
  url: string;
  label?: string;
}

export interface PageHeaderLink {
  label: string;
  target: string;
}

export interface PageFooterColumn {
  heading: string;
  links: { label: string; href: string }[];
}

export interface PageBrandingConfig {
  logoUrl?: string;
  logoMarkStyle?: LogoMarkStyle;
  headerCtaLabel?: string;
  headerCtaTarget?: string;
  navLinks?: PageHeaderLink[];
  footerTagline?: string;
  footerAddress?: string;
  footerHours?: string;
  footerPhone?: string;
  footerEmail?: string;
  footerColumns?: PageFooterColumn[];
  socialLinks?: SocialLinkItem[];
}

export type BlockType =
  | 'heading'
  | 'text'
  | 'image'
  | 'gallery'
  | 'media'
  | 'cta'
  | 'heroSlider'
  | 'masonryGallery'
  | 'imageSlider'
  | 'googleTestimonials'
  | 'cardsSlider'
  | 'promoBanner'
  | 'ctaBanner'
  | 'productCards'
  | 'pricingTiers'
  | 'faqAccordion'
  | 'timelineSteps'
  | 'tabbedShowcase';

export interface HeadingBlock {
  id: string;
  type: 'heading';
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaTarget: string;
  imageUrl?: string;
  imageAlt?: string;
  alignment: 'split' | 'center' | 'editorial';
}

export interface TextHighlight {
  label: string;
  value: string;
  detail: string;
}

export interface TextBlock {
  id: string;
  type: 'text';
  heading: string;
  body: string;
  highlights: TextHighlight[];
}

export interface ImageBlock {
  id: string;
  type: 'image';
  url: string;
  alt: string;
  caption: string;
  aspect: '16:9' | '4:3' | '21:9';
}

export interface GalleryItem {
  id: string;
  url: string;
  alt: string;
  caption: string;
  tag?: string;
}

export interface GalleryBlock {
  id: string;
  type: 'gallery';
  title: string;
  subtitle: string;
  layout: 'bento' | 'grid' | 'strip';
  items: GalleryItem[];
}

export interface MediaBlock {
  id: string;
  type: 'media';
  title: string;
  description: string;
  mediaType: 'video' | 'tour';
  embedUrl: string;
  posterUrl: string;
  durationLabel: string;
}

export interface CtaBlock {
  id: string;
  type: 'cta';
  title: string;
  description: string;
  buttonLabel: string;
  inquiryLabel: string;
}

export interface HeroSlideItem {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaTarget: string;
  imageUrl: string;
  imageAlt: string;
}

export interface HeroSliderBlock {
  id: string;
  type: 'heroSlider';
  slides: HeroSlideItem[];
}

export interface MasonryItem {
  id: string;
  url: string;
  alt: string;
  caption: string;
  tag?: string;
  aspect: 'portrait' | 'landscape' | 'square';
}

export interface MasonryGalleryBlock {
  id: string;
  type: 'masonryGallery';
  title: string;
  subtitle: string;
  items: MasonryItem[];
}

export interface ImageSlideItem {
  id: string;
  url: string;
  alt: string;
  caption: string;
  tag?: string;
}

export interface ImageSliderBlock {
  id: string;
  type: 'imageSlider';
  title: string;
  subtitle: string;
  slides: ImageSlideItem[];
}

export interface GoogleReviewItem {
  id: string;
  author: string;
  role: string;
  rating: number;
  dateLabel: string;
  quote: string;
}

export interface GoogleTestimonialsBlock {
  id: string;
  type: 'googleTestimonials';
  title: string;
  subtitle: string;
  businessName: string;
  overallRating: number;
  reviewCount: number;
  items: GoogleReviewItem[];
}

export interface CardSliderItem {
  id: string;
  kicker: string;
  title: string;
  description: string;
  meta: string;
  imageUrl: string;
  imageAlt: string;
  ctaLabel: string;
  ctaTarget: string;
}

export interface CardsSliderBlock {
  id: string;
  type: 'cardsSlider';
  title: string;
  subtitle: string;
  cards: CardSliderItem[];
}

export interface PromoBannerBlock {
  id: string;
  type: 'promoBanner';
  eyebrow: string;
  title: string;
  description: string;
  offerCode?: string;
  validUntil?: string;
  ctaLabel: string;
  ctaTarget: string;
  imageUrl?: string;
  imageAlt?: string;
  variant: 'accent' | 'split' | 'minimal';
}

export interface CtaBannerBlock {
  id: string;
  type: 'ctaBanner';
  eyebrow: string;
  title: string;
  description: string;
  primaryLabel: string;
  primaryTarget: string;
  secondaryLabel?: string;
  secondaryTarget?: string;
  highlights?: string[];
  layout: 'centered' | 'split';
}

export interface ProductCardItem {
  id: string;
  category: string;
  title: string;
  description: string;
  price: string;
  compareAtPrice?: string;
  badge?: string;
  imageUrl: string;
  imageAlt: string;
  ctaLabel: string;
  ctaTarget: string;
}

export interface ProductCardsBlock {
  id: string;
  type: 'productCards';
  title: string;
  subtitle: string;
  columns?: 2 | 3;
  items: ProductCardItem[];
}

export interface PricingTierItem {
  id: string;
  name: string;
  tagline: string;
  price: string;
  cadence: string;
  featured?: boolean;
  badge?: string;
  features: string[];
  ctaLabel: string;
  ctaTarget: string;
}

export interface PricingTiersBlock {
  id: string;
  type: 'pricingTiers';
  title: string;
  subtitle: string;
  billingNote?: string;
  tiers: PricingTierItem[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
}

export interface FaqAccordionBlock {
  id: string;
  type: 'faqAccordion';
  eyebrow?: string;
  title: string;
  subtitle: string;
  ctaLabel?: string;
  ctaTarget?: string;
  items: FaqItem[];
}

export interface TimelineStepItem {
  id: string;
  stepNumber: string;
  title: string;
  duration: string;
  description: string;
  deliverable?: string;
}

export interface TimelineStepsBlock {
  id: string;
  type: 'timelineSteps';
  eyebrow?: string;
  title: string;
  subtitle: string;
  layout: 'horizontal' | 'vertical';
  steps: TimelineStepItem[];
}

export interface TabbedShowcaseItem {
  id: string;
  title: string;
  detail: string;
  meta: string;
  badge?: string;
}

export interface TabbedShowcaseTab {
  id: string;
  label: string;
  summary: string;
  items: TabbedShowcaseItem[];
}

export interface TabbedShowcaseBlock {
  id: string;
  type: 'tabbedShowcase';
  eyebrow?: string;
  title: string;
  subtitle: string;
  tabs: TabbedShowcaseTab[];
}

export type PageBlock =
  | HeadingBlock
  | TextBlock
  | ImageBlock
  | GalleryBlock
  | MediaBlock
  | CtaBlock
  | HeroSliderBlock
  | MasonryGalleryBlock
  | ImageSliderBlock
  | GoogleTestimonialsBlock
  | CardsSliderBlock
  | PromoBannerBlock
  | CtaBannerBlock
  | ProductCardsBlock
  | PricingTiersBlock
  | FaqAccordionBlock
  | TimelineStepsBlock
  | TabbedShowcaseBlock;

export interface PageDocument {
  slug: string;
  name: string;
  industry: IndustryType;
  tagline: string;
  published: boolean;
  theme: PageTheme;
  seo: SeoConfig;
  branding?: PageBrandingConfig;
  blocks: PageBlock[];
  contactEmail?: string;
  inquiryWebhookUrl?: string;
  deployment?: PageDeploymentInfo;
  generatedFiles?: {
    blocksFile: string;
    rendererFile?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsPageStat {
  slug: string;
  name: string;
  industry: IndustryType;
  views: number;
  desktopViews: number;
  mobileViews: number;
  inquiries: number;
  conversionRate: number;
}

export interface DailyTrafficPoint {
  date: string;
  views: number;
  inquiries: number;
}

export interface InquiryRecord {
  id: string;
  slug: string;
  pageName: string;
  name: string;
  email: string;
  phone: string;
  detail: string;
  message: string;
  createdAt: string;
}

export interface AnalyticsSummary {
  totalViews: number;
  totalDesktopViews: number;
  totalMobileViews: number;
  totalInquiries: number;
  overallConversionRate: number;
  pages: AnalyticsPageStat[];
  dailyTrend: DailyTrafficPoint[];
  inquiries: InquiryRecord[];
}
