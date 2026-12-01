import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Film,
  Play,
  Star,
  Tag,
  X,
} from 'lucide-react';
import type {
  PageBlock,
  PageDocument,
  PricingTierItem,
  ProductCardItem,
} from '../types/page';
import { getSafeVideoEmbedUrl, PALETTE_MAP, sanitizeMediaUrl } from '../lib/theme';
import { ResilientImage } from './ResilientImage';
import { ClientPageFooter, ClientPageHeader } from './PageChrome';

interface BlockRendererProps {
  page: PageDocument;
  onInquirySubmitted?: (slug: string) => void;
  previewMode?: boolean;
  standaloneMode?: boolean;
  showChrome?: boolean;
  stickyHeader?: boolean;
  resolvedDomain?: string;
}

export function BlockRenderer({
  page,
  onInquirySubmitted,
  previewMode = false,
  standaloneMode = false,
  showChrome = true,
  stickyHeader = false,
  resolvedDomain,
}: BlockRendererProps) {
  const tokens = PALETTE_MAP[page.theme.palette] || PALETTE_MAP['stone-cobalt'];
  const headingFontClass =
    page.theme.displayFont === 'serif' ? 'font-serif' : 'font-display';
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedProductDetail, setSelectedProductDetail] = useState<string>('');

  function handleSelectProduct(item: ProductCardItem) {
    setSelectedProductId(item.id);
    setSelectedProductDetail(`${item.title} (${item.price})`);
  }

  function handleSelectTier(tier: PricingTierItem) {
    setSelectedProductId(tier.id);
    setSelectedProductDetail(`${tier.name} — ${tier.price} ${tier.cadence}`.trim());
  }

  return (
    <div
      id="top"
      className={`${tokens.pageBg} ${tokens.textPrimary} min-h-screen flex flex-col transition-colors duration-200`}
    >
      {showChrome && <ClientPageHeader page={page} sticky={stickyHeader} />}

      <main className="flex-1 w-full">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14 sm:space-y-20">
          {page.blocks.length === 0 ? (
            <div className={`rounded-xl border ${tokens.border} ${tokens.surfaceBg} p-12 text-center`}>
              <p className={`text-base font-medium ${tokens.textSecondary}`}>
                This page has no content blocks yet. Open the Admin Studio to add heading, text, gallery, slider, promo, product, or review blocks.
              </p>
            </div>
          ) : (
            page.blocks.map((block, index) => (
              <RenderSingleBlock
                key={block.id || `${block.type}-${index}`}
                block={block}
                page={page}
                tokens={tokens}
                headingFontClass={headingFontClass}
                isFirst={index === 0}
                onInquirySubmitted={onInquirySubmitted}
                previewMode={previewMode}
                standaloneMode={standaloneMode}
                selectedProductId={selectedProductId}
                selectedProductDetail={selectedProductDetail}
                onSelectProduct={handleSelectProduct}
                onSelectTier={handleSelectTier}
              />
            ))
          )}
        </div>
      </main>

      {showChrome && <ClientPageFooter page={page} resolvedDomain={resolvedDomain} />}
    </div>
  );
}

interface SingleBlockProps {
  block: PageBlock;
  page: PageDocument;
  tokens: (typeof PALETTE_MAP)['stone-cobalt'];
  headingFontClass: string;
  isFirst: boolean;
  onInquirySubmitted?: (slug: string) => void;
  previewMode: boolean;
  standaloneMode: boolean;
  selectedProductId: string | null;
  selectedProductDetail: string;
  onSelectProduct: (item: ProductCardItem) => void;
  onSelectTier: (tier: PricingTierItem) => void;
}

function RenderSingleBlock({
  block,
  page,
  tokens,
  headingFontClass,
  isFirst,
  onInquirySubmitted,
  previewMode,
  standaloneMode,
  selectedProductId,
  selectedProductDetail,
  onSelectProduct,
  onSelectTier,
}: SingleBlockProps) {
  switch (block.type) {
    case 'heading': {
      const hasImage = Boolean(block.imageUrl?.trim()) && block.alignment === 'split';
      if (hasImage) {
        return (
          <section id={block.id} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between py-2 space-y-6">
              <div className="space-y-4">
                {block.eyebrow && (
                  <p className={`text-xs sm:text-sm font-medium tracking-wide ${tokens.accentLink}`}>
                    {block.eyebrow}
                  </p>
                )}
                <h1
                  className={`${headingFontClass} font-semibold tracking-tight leading-[1.08] ${
                    page.theme.displayFont === 'serif'
                      ? 'text-4xl sm:text-5xl lg:text-[3.5rem]'
                      : 'text-3xl sm:text-4xl lg:text-[3rem]'
                  }`}
                >
                  {block.title}
                </h1>
                {block.subtitle && (
                  <p className={`text-base sm:text-lg leading-relaxed max-w-xl ${tokens.textSecondary}`}>
                    {block.subtitle}
                  </p>
                )}
              </div>

              {block.ctaLabel && (
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <a
                    href={block.ctaTarget?.startsWith('#') ? block.ctaTarget : `#${page.slug}-cta`}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${tokens.accentBg} ${tokens.accentText} ${tokens.accentHover} focus-visible:outline-2 focus-visible:outline-offset-2`}
                  >
                    <span>{block.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <span className={`text-xs ${tokens.textMuted}`}>
                    {page.name} · {page.industry.charAt(0).toUpperCase() + page.industry.slice(1)}
                  </span>
                </div>
              )}
            </div>

            <div className="lg:col-span-6">
              <div className={`h-72 sm:h-96 lg:h-full lg:min-h-[400px] rounded-xl overflow-hidden border ${tokens.border} ${tokens.subtleBg}`}>
                <ResilientImage
                  src={block.imageUrl}
                  alt={block.imageAlt || block.title}
                  priority={isFirst}
                  fallbackClassName={tokens.subtleBg}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </section>
        );
      }

      return (
        <section
          id={block.id}
          className={`py-4 sm:py-8 ${block.alignment === 'center' ? 'text-center max-w-3xl mx-auto' : 'max-w-4xl'}`}
        >
          {block.eyebrow && (
            <p className={`text-xs sm:text-sm font-medium mb-3 ${tokens.accentLink}`}>
              {block.eyebrow}
            </p>
          )}
          <h1
            className={`${headingFontClass} font-semibold tracking-tight leading-[1.08] text-3xl sm:text-5xl mb-5`}
          >
            {block.title}
          </h1>
          {block.subtitle && (
            <p className={`text-base sm:text-lg leading-relaxed mb-7 ${tokens.textSecondary}`}>
              {block.subtitle}
            </p>
          )}
          {block.ctaLabel && (
            <a
              href={block.ctaTarget?.startsWith('#') ? block.ctaTarget : `#${page.slug}-cta`}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${tokens.accentBg} ${tokens.accentText} ${tokens.accentHover}`}
            >
              <span>{block.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          )}
        </section>
      );
    }

    case 'heroSlider':
      return (
        <HeroSliderRenderer
          block={block}
          page={page}
          tokens={tokens}
          headingFontClass={headingFontClass}
          isFirst={isFirst}
        />
      );

    case 'text':
      return (
        <section id={block.id} className={`border-t ${tokens.border} pt-10 sm:pt-12 space-y-8`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
            <div className="lg:col-span-5">
              <h2 className={`${headingFontClass} text-2xl sm:text-3xl font-semibold tracking-tight leading-snug`}>
                {block.heading}
              </h2>
            </div>
            <div className="lg:col-span-7">
              <p className={`text-base sm:text-[17px] leading-[1.7] ${tokens.textSecondary}`}>
                {block.body}
              </p>
            </div>
          </div>

          {block.highlights && block.highlights.length > 0 && (
            <div className={`grid grid-cols-1 sm:grid-cols-3 gap-px rounded-xl overflow-hidden border ${tokens.border} ${tokens.border.replace('border-', 'bg-')}`}>
              {block.highlights.map((item, idx) => (
                <div key={`${item.label}-${idx}`} className={`${tokens.surfaceBg} p-6 space-y-1.5`}>
                  <p className={`text-xs font-medium ${tokens.textMuted}`}>{item.label}</p>
                  <p className={`${headingFontClass} text-2xl sm:text-3xl font-semibold tabular-nums`}>
                    {item.value}
                  </p>
                  <p className={`text-xs sm:text-sm leading-relaxed ${tokens.textSecondary}`}>
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      );

    case 'image': {
      const aspectClass =
        block.aspect === '4:3'
          ? 'aspect-[4/3]'
          : block.aspect === '21:9'
          ? 'aspect-[21/9]'
          : 'aspect-[16/9]';
      return (
        <figure id={block.id} className="space-y-3">
          <div className={`${aspectClass} w-full rounded-xl overflow-hidden border ${tokens.border} ${tokens.subtleBg}`}>
            <ResilientImage
              src={block.url}
              alt={block.alt || 'Featured showcase image'}
              fallbackClassName={tokens.subtleBg}
              className="w-full h-full object-cover"
            />
          </div>
          {block.caption && (
            <figcaption className={`text-xs sm:text-sm ${tokens.textMuted}`}>
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
    }

    case 'gallery':
      return (
        <section id={block.id} className={`border-t ${tokens.border} pt-10 sm:pt-12 space-y-6`}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <h2 className={`${headingFontClass} text-2xl sm:text-3xl font-semibold tracking-tight`}>
                {block.title}
              </h2>
              {block.subtitle && (
                <p className={`text-sm sm:text-base ${tokens.textSecondary}`}>{block.subtitle}</p>
              )}
            </div>
            <span className={`text-xs tabular-nums ${tokens.textMuted} whitespace-nowrap shrink-0`}>
              {block.items.length} curated views
            </span>
          </div>

          {block.layout === 'bento' && block.items.length >= 3 ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className={`lg:col-span-7 rounded-xl overflow-hidden border ${tokens.border} ${tokens.surfaceBg} flex flex-col`}>
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <ResilientImage
                    src={block.items[0].url}
                    alt={block.items[0].alt}
                    fallbackClassName={tokens.subtleBg}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                  />
                </div>
                <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
                  <p className="text-sm font-medium">{block.items[0].caption}</p>
                  {block.items[0].tag && (
                    <span className={`text-xs ${tokens.textMuted} whitespace-nowrap shrink-0`}>
                      {block.items[0].tag}
                    </span>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
                {block.items.slice(1).map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-xl overflow-hidden border ${tokens.border} ${tokens.surfaceBg} flex flex-col`}
                  >
                    <div className="aspect-[16/9] w-full overflow-hidden">
                      <ResilientImage
                        src={item.url}
                        alt={item.alt}
                        fallbackClassName={tokens.subtleBg}
                        className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                      />
                    </div>
                    <div className="p-4 flex items-center justify-between gap-3">
                      <p className="text-sm font-medium truncate">{item.caption}</p>
                      {item.tag && (
                        <span className={`text-xs ${tokens.textMuted} whitespace-nowrap shrink-0`}>
                          {item.tag}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div
              className={`grid gap-5 ${
                block.layout === 'strip'
                  ? 'grid-cols-1 sm:grid-cols-3'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {block.items.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-xl overflow-hidden border ${tokens.border} ${tokens.surfaceBg} flex flex-col`}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <ResilientImage
                      src={item.url}
                      alt={item.alt}
                      fallbackClassName={tokens.subtleBg}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                    />
                  </div>
                  <div className="p-4 space-y-1">
                    {item.tag && (
                      <p className={`text-xs ${tokens.textMuted}`}>{item.tag}</p>
                    )}
                    <p className="text-sm font-medium">{item.caption}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      );

    case 'masonryGallery':
      return (
        <section id={block.id} className={`border-t ${tokens.border} pt-10 sm:pt-12 space-y-6`}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <h2 className={`${headingFontClass} text-2xl sm:text-3xl font-semibold tracking-tight`}>
                {block.title}
              </h2>
              {block.subtitle && (
                <p className={`text-sm sm:text-base ${tokens.textSecondary}`}>{block.subtitle}</p>
              )}
            </div>
            <span className={`text-xs tabular-nums ${tokens.textMuted} whitespace-nowrap shrink-0`}>
              {block.items.length} masonry frames
            </span>
          </div>

          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            {block.items.map((item) => {
              const aspectClass =
                item.aspect === 'portrait'
                  ? 'aspect-[3/4]'
                  : item.aspect === 'square'
                  ? 'aspect-square'
                  : 'aspect-[4/3]';
              return (
                <figure
                  key={item.id}
                  className={`break-inside-avoid rounded-xl overflow-hidden border ${tokens.border} ${tokens.surfaceBg}`}
                >
                  <div className={`${aspectClass} w-full overflow-hidden`}>
                    <ResilientImage
                      src={item.url}
                      alt={item.alt}
                      fallbackClassName={tokens.subtleBg}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                    />
                  </div>
                  <figcaption className="p-4 space-y-1">
                    {item.tag && (
                      <p className={`text-xs ${tokens.textMuted}`}>{item.tag}</p>
                    )}
                    <p className="text-sm font-medium leading-snug">{item.caption}</p>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>
      );

    case 'imageSlider':
      return (
        <ImageSliderRenderer
          block={block}
          tokens={tokens}
          headingFontClass={headingFontClass}
        />
      );

    case 'googleTestimonials':
      return (
        <section id={block.id} className={`border-t ${tokens.border} pt-10 sm:pt-12 space-y-7`}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <h2 className={`${headingFontClass} text-2xl sm:text-3xl font-semibold tracking-tight`}>
                {block.title}
              </h2>
              {block.subtitle && (
                <p className={`text-sm sm:text-base ${tokens.textSecondary}`}>{block.subtitle}</p>
              )}
            </div>

            <div className={`rounded-xl border ${tokens.border} ${tokens.surfaceBg} px-4 py-3 flex items-center gap-3.5 shrink-0`}>
              <GoogleGMark />
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold tabular-nums">
                    {block.overallRating.toFixed(1)}
                  </span>
                  <div className="flex items-center gap-0.5 text-amber-500" aria-label={`${block.overallRating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3.5 h-3.5 ${
                          star <= Math.round(block.overallRating)
                            ? 'fill-current'
                            : 'opacity-30'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className={`text-xs tabular-nums ${tokens.textMuted}`}>
                  {block.businessName} · {block.reviewCount.toLocaleString()} Google reviews
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {block.items.map((review) => (
              <article
                key={review.id}
                className={`rounded-xl border ${tokens.border} ${tokens.surfaceBg} p-5 sm:p-6 flex flex-col justify-between gap-5`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= review.rating ? 'fill-current' : 'opacity-25'
                          }`}
                        />
                      ))}
                    </div>
                    <span className={`text-xs ${tokens.textMuted}`}>{review.dateLabel}</span>
                  </div>
                  <p className={`text-sm leading-relaxed ${tokens.textSecondary}`}>
                    “{review.quote}”
                  </p>
                </div>

                <div className={`pt-3 border-t ${tokens.border}`}>
                  <p className="text-sm font-semibold">{review.author}</p>
                  <p className={`text-xs ${tokens.textMuted}`}>{review.role}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      );

    case 'cardsSlider':
      return (
        <CardsSliderRenderer
          block={block}
          page={page}
          tokens={tokens}
          headingFontClass={headingFontClass}
        />
      );

    case 'media':
      return (
        <MediaPlayerBlock
          block={block}
          tokens={tokens}
          headingFontClass={headingFontClass}
        />
      );

    case 'promoBanner':
      return (
        <PromoBannerRenderer
          block={block}
          page={page}
          tokens={tokens}
          headingFontClass={headingFontClass}
        />
      );

    case 'ctaBanner':
      return (
        <CtaBannerRenderer
          block={block}
          page={page}
          tokens={tokens}
          headingFontClass={headingFontClass}
        />
      );

    case 'productCards':
      return (
        <ProductCardsRenderer
          block={block}
          page={page}
          tokens={tokens}
          headingFontClass={headingFontClass}
          selectedProductId={selectedProductId}
          onSelectProduct={onSelectProduct}
        />
      );

    case 'pricingTiers':
      return (
        <PricingTiersRenderer
          block={block}
          page={page}
          tokens={tokens}
          headingFontClass={headingFontClass}
          selectedTierId={selectedProductId}
          onSelectTier={onSelectTier}
        />
      );

    case 'faqAccordion':
      return (
        <FaqAccordionRenderer
          block={block}
          page={page}
          tokens={tokens}
          headingFontClass={headingFontClass}
        />
      );

    case 'timelineSteps':
      return (
        <TimelineStepsRenderer
          block={block}
          tokens={tokens}
          headingFontClass={headingFontClass}
        />
      );

    case 'tabbedShowcase':
      return (
        <TabbedShowcaseRenderer
          block={block}
          tokens={tokens}
          headingFontClass={headingFontClass}
        />
      );

    case 'cta':
      return (
        <CtaInquiryBlock
          block={block}
          page={page}
          tokens={tokens}
          headingFontClass={headingFontClass}
          onInquirySubmitted={onInquirySubmitted}
          previewMode={previewMode}
          standaloneMode={standaloneMode}
          prefilledDetail={selectedProductDetail}
        />
      );
  }
}

function HeroSliderRenderer({
  block,
  page,
  tokens,
  headingFontClass,
  isFirst,
}: {
  block: Extract<PageBlock, { type: 'heroSlider' }>;
  page: PageDocument;
  tokens: (typeof PALETTE_MAP)['stone-cobalt'];
  headingFontClass: string;
  isFirst: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const slides = block.slides.length > 0 ? block.slides : [];
  const safeIndex = activeIndex % Math.max(1, slides.length);
  const current = slides[safeIndex];

  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [slides.length, paused]);

  if (!current) return null;

  return (
    <section
      id={block.id}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`relative rounded-2xl overflow-hidden border ${tokens.border} bg-slate-950 text-white`}
    >
      <div className="relative h-[440px] sm:h-[520px] lg:h-[560px] w-full">
        <ResilientImage
          src={current.imageUrl}
          alt={current.imageAlt || current.title}
          priority={isFirst}
          fallbackClassName="bg-slate-900 text-slate-300"
          className="w-full h-full object-cover transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15" />

        <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-10 lg:p-12">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs sm:text-sm font-medium text-white/85">
              {current.eyebrow}
            </span>
            {slides.length > 1 && (
              <span className="text-xs font-mono tabular-nums text-white/80">
                {String(safeIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
              </span>
            )}
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-4 max-w-2xl">
              <h1
                className={`${headingFontClass} font-semibold tracking-tight leading-[1.06] ${
                  page.theme.displayFont === 'serif'
                    ? 'text-3xl sm:text-5xl lg:text-[3.5rem]'
                    : 'text-3xl sm:text-4xl lg:text-[3.1rem]'
                }`}
              >
                {current.title}
              </h1>
              {current.subtitle && (
                <p className="text-sm sm:text-base lg:text-lg text-white/85 leading-relaxed max-w-xl">
                  {current.subtitle}
                </p>
              )}
              {current.ctaLabel && (
                <div className="pt-1">
                  <a
                    href={
                      current.ctaTarget?.startsWith('#')
                        ? current.ctaTarget
                        : `#${page.slug}-cta`
                    }
                    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${tokens.accentBg} ${tokens.accentText} ${tokens.accentHover}`}
                  >
                    <span>{current.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              )}
            </div>

            {slides.length > 1 && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length)
                  }
                  aria-label="Previous hero slide"
                  className="w-10 h-10 rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-xs border border-white/20 flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % slides.length)}
                  aria-label="Next hero slide"
                  className="w-10 h-10 rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-xs border border-white/20 flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {slides.length > 1 && (
        <div className="bg-black/80 px-6 sm:px-10 py-3 flex items-center gap-3 overflow-x-auto border-t border-white/10">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`text-left text-xs py-1 px-2.5 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                idx === safeIndex
                  ? 'bg-white text-slate-950 font-semibold'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              <span className="tabular-nums mr-1.5">{String(idx + 1).padStart(2, '0')}.</span>
              <span>{slide.eyebrow || slide.title}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function ImageSliderRenderer({
  block,
  tokens,
  headingFontClass,
}: {
  block: Extract<PageBlock, { type: 'imageSlider' }>;
  tokens: (typeof PALETTE_MAP)['stone-cobalt'];
  headingFontClass: string;
}) {
  const [index, setIndex] = useState(0);
  const slides = block.slides;
  if (slides.length === 0) return null;
  const safeIndex = index % slides.length;
  const active = slides[safeIndex];

  return (
    <section id={block.id} className={`border-t ${tokens.border} pt-10 sm:pt-12 space-y-6`}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <h2 className={`${headingFontClass} text-2xl sm:text-3xl font-semibold tracking-tight`}>
            {block.title}
          </h2>
          {block.subtitle && (
            <p className={`text-sm sm:text-base ${tokens.textSecondary}`}>{block.subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className={`text-xs font-mono tabular-nums mr-2 ${tokens.textMuted}`}>
            {String(safeIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev - 1 + slides.length) % slides.length)}
            aria-label="Previous image"
            className={`w-10 h-10 rounded-lg border ${tokens.border} ${tokens.surfaceBg} flex items-center justify-center hover:opacity-80 transition-opacity`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
            aria-label="Next image"
            className={`w-10 h-10 rounded-lg border ${tokens.border} ${tokens.surfaceBg} flex items-center justify-center hover:opacity-80 transition-opacity`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className={`rounded-xl overflow-hidden border ${tokens.border} ${tokens.surfaceBg}`}>
        <div className="aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden">
          <ResilientImage
            src={active.url}
            alt={active.alt}
            fallbackClassName={tokens.subtleBg}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            {active.tag && <p className={`text-xs ${tokens.textMuted}`}>{active.tag}</p>}
            <p className="text-sm sm:text-base font-medium">{active.caption}</p>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndex(idx)}
                aria-label={`View slide ${idx + 1}: ${s.caption}`}
                className={`w-14 h-9 rounded-md overflow-hidden border transition-opacity shrink-0 ${
                  idx === safeIndex
                    ? 'border-current opacity-100 ring-1 ring-current'
                    : `${tokens.border} opacity-55 hover:opacity-85`
                }`}
              >
                <ResilientImage src={s.url} alt={s.alt} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function CardsSliderRenderer({
  block,
  page,
  tokens,
  headingFontClass,
}: {
  block: Extract<PageBlock, { type: 'cardsSlider' }>;
  page: PageDocument;
  tokens: (typeof PALETTE_MAP)['stone-cobalt'];
  headingFontClass: string;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);

  function scrollByCard(direction: -1 | 1) {
    if (!trackRef.current) return;
    const width = Math.min(400, trackRef.current.clientWidth * 0.8);
    trackRef.current.scrollBy({ left: direction * width, behavior: 'smooth' });
  }

  return (
    <section id={block.id} className={`border-t ${tokens.border} pt-10 sm:pt-12 space-y-6`}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <h2 className={`${headingFontClass} text-2xl sm:text-3xl font-semibold tracking-tight`}>
            {block.title}
          </h2>
          {block.subtitle && (
            <p className={`text-sm sm:text-base ${tokens.textSecondary}`}>{block.subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Scroll cards left"
            className={`w-10 h-10 rounded-lg border ${tokens.border} ${tokens.surfaceBg} flex items-center justify-center hover:opacity-80 transition-opacity`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Scroll cards right"
            className={`w-10 h-10 rounded-lg border ${tokens.border} ${tokens.surfaceBg} flex items-center justify-center hover:opacity-80 transition-opacity`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-2 scroll-smooth"
      >
        {block.cards.map((card) => (
          <article
            key={card.id}
            className={`snap-start shrink-0 w-[85%] sm:w-[46%] lg:w-[32%] rounded-xl border ${tokens.border} ${tokens.surfaceBg} overflow-hidden flex flex-col justify-between`}
          >
            <div>
              <div className="aspect-[16/10] w-full overflow-hidden">
                <ResilientImage
                  src={card.imageUrl}
                  alt={card.imageAlt || card.title}
                  fallbackClassName={tokens.subtleBg}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                />
              </div>
              <div className="p-5 space-y-2">
                <div className={`flex items-center gap-2 text-xs ${tokens.textMuted}`}>
                  <span>{card.kicker}</span>
                  {card.meta && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{card.meta}</span>
                    </>
                  )}
                </div>
                <h3 className={`${headingFontClass} text-xl font-semibold leading-snug`}>
                  {card.title}
                </h3>
                <p className={`text-sm leading-relaxed ${tokens.textSecondary}`}>
                  {card.description}
                </p>
              </div>
            </div>

            {card.ctaLabel && (
              <div className="px-5 pb-5 pt-1">
                <a
                  href={card.ctaTarget?.startsWith('#') ? card.ctaTarget : `#${page.slug}-cta`}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold ${tokens.accentLink} hover:underline`}
                >
                  <span>{card.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

function GoogleGMark() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

function MediaPlayerBlock({
  block,
  tokens,
  headingFontClass,
}: {
  block: Extract<PageBlock, { type: 'media' }>;
  tokens: (typeof PALETTE_MAP)['stone-cobalt'];
  headingFontClass: string;
}) {
  const [tourOpen, setTourOpen] = useState(false);
  const safeEmbed = getSafeVideoEmbedUrl(block.embedUrl);

  return (
    <section id={block.id} className={`border-t ${tokens.border} pt-10 sm:pt-12 space-y-6`}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <h2 className={`${headingFontClass} text-2xl sm:text-3xl font-semibold tracking-tight`}>
            {block.title}
          </h2>
          {block.description && (
            <p className={`text-sm sm:text-base ${tokens.textSecondary}`}>{block.description}</p>
          )}
        </div>
        {block.durationLabel && (
          <span className={`text-xs ${tokens.textMuted} whitespace-nowrap shrink-0`}>
            {block.mediaType === 'tour' ? 'Interactive Tour' : 'Video Showcase'} · {block.durationLabel}
          </span>
        )}
      </div>

      <div className={`rounded-xl overflow-hidden border ${tokens.border} ${tokens.surfaceBg}`}>
        {safeEmbed ? (
          <div className="aspect-video w-full bg-black">
            <iframe
              src={safeEmbed}
              title={block.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden">
            <ResilientImage
              src={block.posterUrl}
              alt={block.title}
              fallbackClassName={tokens.subtleBg}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent flex flex-col justify-end p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-white space-y-1 max-w-xl">
                  <p className="text-xs text-white/80 flex items-center gap-1.5">
                    <Film className="w-3.5 h-3.5" />
                    <span>{block.mediaType === 'tour' ? 'Virtual Walkthrough Preview' : 'Featured Media Reel'}</span>
                  </p>
                  <p className="text-lg sm:text-xl font-semibold">{block.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setTourOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white text-slate-900 text-sm font-semibold hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Open Media Viewer</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {tourOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={block.title}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div className="bg-white text-slate-900 rounded-xl max-w-3xl w-full overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
              <p className="text-sm font-semibold truncate">{block.title}</p>
              <button
                type="button"
                onClick={() => setTourOpen(false)}
                aria-label="Close media viewer"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="aspect-video bg-slate-950 relative overflow-hidden">
              <ResilientImage
                src={block.posterUrl}
                alt={block.title}
                className="w-full h-full object-cover opacity-90"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/85 to-transparent text-white">
                <p className="text-sm font-medium">{block.description}</p>
                <p className="text-xs text-white/75 mt-1">
                  Paste any YouTube or Vimeo link inside the Admin Studio media block to embed live streaming video here.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function PromoBannerRenderer({
  block,
  page,
  tokens,
  headingFontClass,
}: {
  block: Extract<PageBlock, { type: 'promoBanner' }>;
  page: PageDocument;
  tokens: (typeof PALETTE_MAP)['stone-cobalt'];
  headingFontClass: string;
}) {
  const [copied, setCopied] = useState(false);
  const target = block.ctaTarget?.startsWith('#') ? block.ctaTarget : `#${page.slug}-cta`;
  const hasSplitImage = block.variant === 'split' && Boolean(sanitizeMediaUrl(block.imageUrl));

  function handleCopyCode() {
    if (!block.offerCode) return;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(block.offerCode).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  if (block.variant === 'accent') {
    return (
      <section
        id={block.id}
        className={`rounded-2xl ${tokens.accentBg} ${tokens.accentText} p-7 sm:p-10 lg:p-12`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium opacity-85">
              <span>{block.eyebrow}</span>
              {block.validUntil && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{block.validUntil}</span>
                </>
              )}
            </div>
            <h2 className={`${headingFontClass} text-2xl sm:text-4xl font-semibold tracking-tight leading-tight text-balance`}>
              {block.title}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed opacity-90">
              {block.description}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
            {block.offerCode && (
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-black/20 hover:bg-black/30 text-xs font-mono tracking-wider transition-colors whitespace-nowrap shrink-0"
              >
                <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{block.offerCode}</span>
                {copied ? (
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
                )}
                <span className="font-sans font-medium">{copied ? 'Copied' : 'Copy'}</span>
              </button>
            )}
            <a
              href={target}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-slate-900 hover:bg-slate-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span>{block.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id={block.id}
      className={`rounded-2xl border ${tokens.border} ${
        block.variant === 'minimal' ? tokens.subtleBg : tokens.surfaceBg
      } overflow-hidden`}
    >
      <div
        className={`grid grid-cols-1 ${
          hasSplitImage ? 'lg:grid-cols-12 items-stretch' : ''
        }`}
      >
        <div
          className={`${
            hasSplitImage ? 'lg:col-span-7' : ''
          } p-7 sm:p-10 flex flex-col justify-between gap-6`}
        >
          <div className="space-y-3">
            <div className={`flex flex-wrap items-center gap-2 text-xs font-medium ${tokens.accentLink}`}>
              <span>{block.eyebrow}</span>
              {block.validUntil && (
                <>
                  <span aria-hidden="true" className={tokens.textMuted}>·</span>
                  <span className={`tabular-nums ${tokens.textMuted}`}>{block.validUntil}</span>
                </>
              )}
            </div>
            <h2 className={`${headingFontClass} text-2xl sm:text-3xl font-semibold tracking-tight leading-snug text-balance`}>
              {block.title}
            </h2>
            <p className={`text-sm sm:text-base leading-relaxed max-w-2xl ${tokens.textSecondary}`}>
              {block.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={target}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${tokens.accentBg} ${tokens.accentText} ${tokens.accentHover}`}
            >
              <span>{block.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            {block.offerCode && (
              <button
                type="button"
                onClick={handleCopyCode}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border ${tokens.border} ${tokens.pageBg} text-xs font-mono font-medium transition-opacity hover:opacity-80 whitespace-nowrap shrink-0`}
              >
                <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{block.offerCode}</span>
                <span className={`font-sans ${tokens.accentLink}`}>
                  {copied ? 'Copied' : 'Copy Code'}
                </span>
              </button>
            )}
          </div>
        </div>

        {hasSplitImage && (
          <div className={`lg:col-span-5 min-h-[240px] ${tokens.subtleBg}`}>
            <ResilientImage
              src={block.imageUrl}
              alt={block.imageAlt || block.title}
              fallbackClassName={tokens.subtleBg}
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>
    </section>
  );
}

function CtaBannerRenderer({
  block,
  page,
  tokens,
  headingFontClass,
}: {
  block: Extract<PageBlock, { type: 'ctaBanner' }>;
  page: PageDocument;
  tokens: (typeof PALETTE_MAP)['stone-cobalt'];
  headingFontClass: string;
}) {
  const primaryHref = block.primaryTarget?.startsWith('#')
    ? block.primaryTarget
    : `#${page.slug}-cta`;
  const secondaryHref = block.secondaryTarget?.startsWith('#')
    ? block.secondaryTarget
    : '#page-footer';

  return (
    <section
      id={block.id}
      className={`rounded-2xl border ${tokens.border} ${tokens.subtleBg} p-7 sm:p-10 lg:p-12`}
    >
      <div
        className={
          block.layout === 'centered'
            ? 'max-w-2xl mx-auto text-center space-y-5'
            : 'flex flex-col lg:flex-row lg:items-center justify-between gap-8'
        }
      >
        <div className={block.layout === 'centered' ? 'space-y-3' : 'space-y-3 max-w-2xl'}>
          {block.eyebrow && (
            <p className={`text-xs font-semibold tracking-wide ${tokens.accentLink}`}>
              {block.eyebrow}
            </p>
          )}
          <h2 className={`${headingFontClass} text-2xl sm:text-4xl font-semibold tracking-tight leading-tight text-balance`}>
            {block.title}
          </h2>
          <p className={`text-sm sm:text-base leading-relaxed ${tokens.textSecondary}`}>
            {block.description}
          </p>
          {block.highlights && block.highlights.length > 0 && (
            <p
              className={`text-xs font-medium pt-1 ${tokens.textMuted} ${
                block.layout === 'centered' ? 'text-center' : ''
              }`}
            >
              {block.highlights.join(' · ')}
            </p>
          )}
        </div>

        <div
          className={`flex flex-wrap items-center gap-3 shrink-0 ${
            block.layout === 'centered' ? 'justify-center pt-1' : ''
          }`}
        >
          <a
            href={primaryHref}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${tokens.accentBg} ${tokens.accentText} ${tokens.accentHover}`}
          >
            <span>{block.primaryLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </a>
          {block.secondaryLabel && (
            <a
              href={secondaryHref}
              className={`inline-flex items-center px-5 py-2.5 rounded-lg border ${tokens.border} ${tokens.surfaceBg} text-sm font-semibold hover:opacity-85 transition-opacity whitespace-nowrap shrink-0`}
            >
              {block.secondaryLabel}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

function ProductCardsRenderer({
  block,
  page,
  tokens,
  headingFontClass,
  selectedProductId,
  onSelectProduct,
}: {
  block: Extract<PageBlock, { type: 'productCards' }>;
  page: PageDocument;
  tokens: (typeof PALETTE_MAP)['stone-cobalt'];
  headingFontClass: string;
  selectedProductId: string | null;
  onSelectProduct: (item: ProductCardItem) => void;
}) {
  const colsClass =
    block.columns === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <section id={block.id} className={`border-t ${tokens.border} pt-10 sm:pt-12 space-y-6`}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <h2 className={`${headingFontClass} text-2xl sm:text-3xl font-semibold tracking-tight`}>
            {block.title}
          </h2>
          {block.subtitle && (
            <p className={`text-sm sm:text-base ${tokens.textSecondary}`}>{block.subtitle}</p>
          )}
        </div>
        <span className={`text-xs tabular-nums ${tokens.textMuted} whitespace-nowrap shrink-0`}>
          {block.items.length} curated offerings
        </span>
      </div>

      <div className={`grid ${colsClass} gap-5 sm:gap-6`}>
        {block.items.map((item) => {
          const isSelected = selectedProductId === item.id;
          const target = item.ctaTarget?.startsWith('#') ? item.ctaTarget : `#${page.slug}-cta`;

          return (
            <article
              key={item.id}
              className={`rounded-xl border ${
                isSelected ? 'border-current ring-1 ring-current' : tokens.border
              } ${tokens.surfaceBg} overflow-hidden flex flex-col justify-between transition-shadow`}
            >
              <div>
                <div className={`aspect-[4/3] w-full overflow-hidden ${tokens.subtleBg}`}>
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.imageAlt || item.title}
                    fallbackClassName={tokens.subtleBg}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                  />
                </div>

                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={`uppercase tracking-wider font-medium ${tokens.textMuted}`}>
                      {item.category}
                    </span>
                    {item.badge && (
                      <span className={`font-medium ${tokens.accentLink} whitespace-nowrap shrink-0`}>
                        {item.badge}
                      </span>
                    )}
                  </div>

                  <h3 className={`${headingFontClass} text-lg sm:text-xl font-semibold leading-snug`}>
                    {item.title}
                  </h3>

                  <p className={`text-sm leading-relaxed ${tokens.textSecondary}`}>
                    {item.description}
                  </p>
                </div>
              </div>

              <div className={`px-5 pb-5 pt-3 border-t ${tokens.border} flex items-center justify-between gap-4`}>
                <div className="flex items-baseline gap-2 tabular-nums">
                  <span className="text-base sm:text-lg font-bold">{item.price}</span>
                  {item.compareAtPrice && (
                    <span className={`text-xs line-through ${tokens.textMuted}`}>
                      {item.compareAtPrice}
                    </span>
                  )}
                </div>

                <a
                  href={target}
                  onClick={() => onSelectProduct(item)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? `${tokens.accentBg} ${tokens.accentText}`
                      : `border ${tokens.border} ${tokens.subtleBg} hover:opacity-80`
                  }`}
                >
                  {isSelected ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Selected</span>
                    </>
                  ) : (
                    <>
                      <span>{item.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </>
                  )}
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function PricingTiersRenderer({
  block,
  page,
  tokens,
  headingFontClass,
  selectedTierId,
  onSelectTier,
}: {
  block: Extract<PageBlock, { type: 'pricingTiers' }>;
  page: PageDocument;
  tokens: (typeof PALETTE_MAP)['stone-cobalt'];
  headingFontClass: string;
  selectedTierId: string | null;
  onSelectTier: (tier: PricingTierItem) => void;
}) {
  return (
    <section id={block.id} className={`border-t ${tokens.border} pt-10 sm:pt-12 space-y-8 scroll-mt-24`}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <h2
            className={`${headingFontClass} text-2xl sm:text-3xl font-bold tracking-tight text-balance`}
          >
            {block.title}
          </h2>
          <p className={`text-sm sm:text-base ${tokens.textSecondary}`}>{block.subtitle}</p>
        </div>
        {block.billingNote && (
          <p className={`text-xs font-medium ${tokens.textMuted} whitespace-nowrap shrink-0`}>
            {block.billingNote}
          </p>
        )}
      </div>

      <div
        className={`grid grid-cols-1 gap-5 ${
          block.tiers.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'
        }`}
      >
        {block.tiers.map((tier) => {
          const isSelected = selectedTierId === tier.id;
          const target = tier.ctaTarget?.startsWith('#') ? tier.ctaTarget : `#${page.slug}-cta`;

          return (
            <article
              key={tier.id}
              className={`rounded-xl border p-6 sm:p-7 flex flex-col justify-between gap-6 transition-colors ${
                tier.featured
                  ? `${tokens.accentBg} ${tokens.accentText} border-transparent`
                  : `${tokens.surfaceBg} ${tokens.border}`
              }`}
            >
              <div className="space-y-5">
                <div className="space-y-1">
                  {tier.badge && (
                    <p
                      className={`text-xs font-semibold uppercase tracking-wider ${
                        tier.featured ? 'opacity-80' : tokens.accentLink
                      }`}
                    >
                      {tier.badge}
                    </p>
                  )}
                  <h3 className={`${headingFontClass} text-xl font-bold leading-snug`}>
                    {tier.name}
                  </h3>
                </div>

                <div className="flex items-baseline gap-2 tabular-nums">
                  <span className={`${headingFontClass} text-3xl sm:text-4xl font-bold tracking-tight`}>
                    {tier.price}
                  </span>
                  {tier.cadence && (
                    <span
                      className={`text-xs sm:text-sm ${
                        tier.featured ? 'opacity-80' : tokens.textMuted
                      }`}
                    >
                      {tier.cadence}
                    </span>
                  )}
                </div>

                <p
                  className={`text-sm leading-relaxed ${
                    tier.featured ? 'opacity-90' : tokens.textSecondary
                  }`}
                >
                  {tier.tagline}
                </p>

                {tier.features.length > 0 && (
                  <ul
                    className={`space-y-2.5 pt-4 border-t text-sm ${
                      tier.featured ? 'border-white/15' : tokens.border
                    }`}
                  >
                    {tier.features.map((feat, i) => (
                      <li key={`${tier.id}-f-${i}`} className="flex items-start gap-2.5">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            tier.featured ? 'opacity-90' : tokens.accentLink
                          }`}
                          aria-hidden="true"
                        />
                        <span className={tier.featured ? 'opacity-95' : tokens.textSecondary}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <a
                href={target}
                onClick={() => onSelectTier(tier)}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 ${
                  tier.featured
                    ? `${tokens.surfaceBg} ${tokens.textPrimary}`
                    : `${tokens.accentBg} ${tokens.accentText}`
                }`}
              >
                {isSelected ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Selected for Inquiry</span>
                  </>
                ) : (
                  <>
                    <span>{tier.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </a>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function FaqAccordionRenderer({
  block,
  page,
  tokens,
  headingFontClass,
}: {
  block: Extract<PageBlock, { type: 'faqAccordion' }>;
  page: PageDocument;
  tokens: (typeof PALETTE_MAP)['stone-cobalt'];
  headingFontClass: string;
}) {
  const [openId, setOpenId] = useState<string | null>(block.items[0]?.id ?? null);
  const ctaTarget = block.ctaTarget?.startsWith('#') ? block.ctaTarget : `#${page.slug}-cta`;

  return (
    <section
      id={block.id}
      className={`border-t ${tokens.border} pt-10 sm:pt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start scroll-mt-24`}
    >
      <div className="lg:col-span-4 space-y-3">
        {block.eyebrow && (
          <p className={`text-xs font-semibold uppercase tracking-wider ${tokens.accentLink}`}>
            {block.eyebrow}
          </p>
        )}
        <h2
          className={`${headingFontClass} text-2xl sm:text-3xl font-bold tracking-tight text-balance`}
        >
          {block.title}
        </h2>
        <p className={`text-sm sm:text-base leading-relaxed ${tokens.textSecondary}`}>
          {block.subtitle}
        </p>
        {block.ctaLabel && (
          <div className="pt-2">
            <a
              href={ctaTarget}
              className={`inline-flex items-center gap-2 text-sm font-semibold ${tokens.accentLink} hover:underline`}
            >
              <span>{block.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>

      <div className="lg:col-span-8 divide-y divide-current/10 border-y border-current/10">
        {block.items.map((item, idx) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} className="py-4 sm:py-5">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="w-full flex items-start justify-between gap-4 text-left group"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className={`tabular-nums font-medium ${tokens.textMuted}`}>
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    {item.category && (
                      <>
                        <span aria-hidden="true" className={tokens.textMuted}>
                          ·
                        </span>
                        <span className={`font-medium ${tokens.accentLink}`}>{item.category}</span>
                      </>
                    )}
                  </div>
                  <span className={`${headingFontClass} block text-base sm:text-lg font-semibold leading-snug`}>
                    {item.question}
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 mt-1 transition-transform duration-200 ${
                    tokens.textMuted
                  } ${isOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {isOpen && (
                <div className={`pt-3 pr-8 text-sm sm:text-base leading-relaxed ${tokens.textSecondary}`}>
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function TimelineStepsRenderer({
  block,
  tokens,
  headingFontClass,
}: {
  block: Extract<PageBlock, { type: 'timelineSteps' }>;
  tokens: (typeof PALETTE_MAP)['stone-cobalt'];
  headingFontClass: string;
}) {
  const isHorizontal = block.layout === 'horizontal';

  return (
    <section id={block.id} className={`border-t ${tokens.border} pt-10 sm:pt-12 space-y-8 scroll-mt-24`}>
      <div className="space-y-2 max-w-2xl">
        {block.eyebrow && (
          <p className={`text-xs font-semibold uppercase tracking-wider ${tokens.accentLink}`}>
            {block.eyebrow}
          </p>
        )}
        <h2
          className={`${headingFontClass} text-2xl sm:text-3xl font-bold tracking-tight text-balance`}
        >
          {block.title}
        </h2>
        <p className={`text-sm sm:text-base ${tokens.textSecondary}`}>{block.subtitle}</p>
      </div>

      {isHorizontal ? (
        <div
          className={`grid grid-cols-1 gap-5 ${
            block.steps.length <= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {block.steps.map((step, idx) => (
            <div
              key={step.id}
              className={`rounded-xl border ${tokens.border} ${tokens.surfaceBg} p-5 sm:p-6 flex flex-col justify-between gap-4`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className={`${headingFontClass} font-bold text-sm tabular-nums ${tokens.accentLink}`}
                  >
                    {step.stepNumber || String(idx + 1).padStart(2, '0')}
                  </span>
                  {step.duration && (
                    <span className={`font-medium ${tokens.textMuted} whitespace-nowrap shrink-0`}>
                      {step.duration}
                    </span>
                  )}
                </div>
                <h3 className={`${headingFontClass} text-lg font-semibold leading-snug`}>
                  {step.title}
                </h3>
                <p className={`text-sm leading-relaxed ${tokens.textSecondary}`}>
                  {step.description}
                </p>
              </div>
              {step.deliverable && (
                <p className={`text-xs font-medium pt-3 border-t ${tokens.border} ${tokens.textMuted}`}>
                  {step.deliverable}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className={`rounded-2xl border ${tokens.border} ${tokens.surfaceBg} divide-y divide-current/10`}>
          {block.steps.map((step, idx) => (
            <div
              key={step.id}
              className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-start"
            >
              <div className="md:col-span-2 flex items-center md:block justify-between gap-2">
                <span
                  className={`${headingFontClass} text-xl sm:text-2xl font-bold tabular-nums ${tokens.accentLink}`}
                >
                  {step.stepNumber || String(idx + 1).padStart(2, '0')}
                </span>
                {step.duration && (
                  <p className={`text-xs font-medium mt-0.5 ${tokens.textMuted}`}>{step.duration}</p>
                )}
              </div>
              <div className="md:col-span-4 space-y-1">
                <h3 className={`${headingFontClass} text-lg font-semibold leading-snug`}>
                  {step.title}
                </h3>
                {step.deliverable && (
                  <p className={`text-xs font-medium ${tokens.accentLink}`}>{step.deliverable}</p>
                )}
              </div>
              <div className="md:col-span-6">
                <p className={`text-sm sm:text-base leading-relaxed ${tokens.textSecondary}`}>
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function TabbedShowcaseRenderer({
  block,
  tokens,
  headingFontClass,
}: {
  block: Extract<PageBlock, { type: 'tabbedShowcase' }>;
  tokens: (typeof PALETTE_MAP)['stone-cobalt'];
  headingFontClass: string;
}) {
  const [activeTabId, setActiveTabId] = useState<string>(block.tabs[0]?.id ?? '');
  const activeTab = block.tabs.find((t) => t.id === activeTabId) || block.tabs[0];

  if (!activeTab) return null;

  return (
    <section id={block.id} className={`border-t ${tokens.border} pt-10 sm:pt-12 space-y-6 scroll-mt-24`}>
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          {block.eyebrow && (
            <p className={`text-xs font-semibold uppercase tracking-wider ${tokens.accentLink}`}>
              {block.eyebrow}
            </p>
          )}
          <h2
            className={`${headingFontClass} text-2xl sm:text-3xl font-bold tracking-tight text-balance`}
          >
            {block.title}
          </h2>
          <p className={`text-sm sm:text-base ${tokens.textSecondary}`}>{block.subtitle}</p>
        </div>

        <div
          role="tablist"
          aria-label={block.title}
          className={`flex flex-wrap items-center gap-1.5 p-1 rounded-xl border ${tokens.border} ${tokens.subtleBg} self-start lg:self-auto`}
        >
          {block.tabs.map((tab) => {
            const selected = tab.id === activeTab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTabId(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  selected
                    ? `${tokens.accentBg} ${tokens.accentText}`
                    : `${tokens.textSecondary} hover:opacity-80`
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={`rounded-2xl border ${tokens.border} ${tokens.surfaceBg} p-6 sm:p-8 space-y-6`}>
        {activeTab.summary && (
          <p className={`text-sm leading-relaxed max-w-3xl border-b border-current/10 pb-4 ${tokens.textSecondary}`}>
            {activeTab.summary}
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
          {activeTab.items.map((entry) => (
            <div
              key={entry.id}
              className={`pb-4 border-b ${tokens.border} flex items-start justify-between gap-4`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-sm sm:text-base">{entry.title}</span>
                  {entry.badge && (
                    <>
                      <span aria-hidden="true" className={tokens.textMuted}>
                        ·
                      </span>
                      <span className={`font-medium ${tokens.accentLink}`}>{entry.badge}</span>
                    </>
                  )}
                </div>
                <p className={`text-xs sm:text-sm leading-relaxed ${tokens.textSecondary}`}>
                  {entry.detail}
                </p>
              </div>
              {entry.meta && (
                <span className="text-sm font-bold tabular-nums whitespace-nowrap shrink-0">
                  {entry.meta}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CtaInquiryBlock({
  block,
  page,
  tokens,
  headingFontClass,
  onInquirySubmitted,
  previewMode,
  standaloneMode,
  prefilledDetail,
}: {
  block: Extract<PageBlock, { type: 'cta' }>;
  page: PageDocument;
  tokens: (typeof PALETTE_MAP)['stone-cobalt'];
  headingFontClass: string;
  onInquirySubmitted?: (slug: string) => void;
  previewMode: boolean;
  standaloneMode: boolean;
  prefilledDetail?: string;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [detail, setDetail] = useState(prefilledDetail || '');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (prefilledDetail) {
      setDetail(prefilledDetail);
      setSubmitted(false);
    }
  }, [prefilledDetail]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter your name and a valid email address.');
      return;
    }

    if (previewMode) {
      setSubmitted(true);
      return;
    }

    const payload = {
      slug: page.slug,
      pageName: page.name,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      detail: detail.trim(),
      message: message.trim(),
    };

    setSubmitting(true);
    try {
      if (standaloneMode) {
        const webhook = page.inquiryWebhookUrl?.trim();
        if (webhook && webhook.startsWith('https://')) {
          const res = await fetch(webhook, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(payload),
          });
          if (!res.ok) {
            throw new Error('Could not deliver inquiry to configured endpoint.');
          }
        } else if (page.contactEmail?.trim()) {
          const subject = encodeURIComponent(`Inquiry for ${page.name}: ${payload.detail || payload.name}`);
          const bodyText = encodeURIComponent(
            `Name: ${payload.name}\nEmail: ${payload.email}\nPhone: ${payload.phone || 'N/A'}\nDetail: ${payload.detail || 'N/A'}\n\n${payload.message}`
          );
          window.location.href = `mailto:${encodeURIComponent(page.contactEmail.trim())}?subject=${subject}&body=${bodyText}`;
        }
        setSubmitted(true);
        setName('');
        setEmail('');
        setPhone('');
        setDetail('');
        setMessage('');
        onInquirySubmitted?.(page.slug);
        return;
      }

      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Could not submit inquiry.');
      }
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setDetail('');
      setMessage('');
      onInquirySubmitted?.(page.slug);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id={block.id.includes('cta') ? block.id : `${page.slug}-cta`}
      className={`rounded-xl border ${tokens.border} ${tokens.surfaceBg} p-6 sm:p-10`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-5 space-y-3">
          <p className={`text-xs font-medium ${tokens.accentLink}`}>Direct Request</p>
          <h2 className={`${headingFontClass} text-2xl sm:text-3xl font-semibold tracking-tight`}>
            {block.title}
          </h2>
          <p className={`text-sm sm:text-base leading-relaxed ${tokens.textSecondary}`}>
            {block.description}
          </p>
        </div>

        <div className="lg:col-span-7">
          {submitted ? (
            <div className={`rounded-xl border ${tokens.border} ${tokens.subtleBg} p-6 space-y-3`}>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className={`w-5 h-5 ${tokens.accentLink}`} />
                <h3 className="text-base font-semibold">Request Received</h3>
              </div>
              <p className={`text-sm ${tokens.textSecondary}`}>
                Thank you for contacting {page.name}. Your request has been logged and our coordinator will follow up shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className={`text-xs font-semibold underline ${tokens.accentLink}`}
              >
                Send another request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className={`text-xs font-medium ${tokens.textSecondary}`}>Full Name</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jordan Alvarez"
                    className={`w-full px-3.5 py-2.5 rounded-lg border ${tokens.border} ${tokens.pageBg} text-sm focus:outline-none focus:ring-2 focus:ring-slate-400`}
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className={`text-xs font-medium ${tokens.textSecondary}`}>Email Address</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jordan@example.com"
                    className={`w-full px-3.5 py-2.5 rounded-lg border ${tokens.border} ${tokens.pageBg} text-sm focus:outline-none focus:ring-2 focus:ring-slate-400`}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className={`text-xs font-medium ${tokens.textSecondary}`}>Phone (Optional)</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(555) 234-8910"
                    className={`w-full px-3.5 py-2.5 rounded-lg border ${tokens.border} ${tokens.pageBg} text-sm focus:outline-none focus:ring-2 focus:ring-slate-400`}
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className={`text-xs font-medium ${tokens.textSecondary}`}>
                    {block.inquiryLabel || 'Preferred Date & Details'}
                  </span>
                  <input
                    type="text"
                    value={detail}
                    onChange={(e) => setDetail(e.target.value)}
                    placeholder="Preferred date or package"
                    className={`w-full px-3.5 py-2.5 rounded-lg border ${tokens.border} ${tokens.pageBg} text-sm focus:outline-none focus:ring-2 focus:ring-slate-400`}
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className={`text-xs font-medium ${tokens.textSecondary}`}>Notes</span>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share any preferences, accessibility needs, or questions..."
                  className={`w-full px-3.5 py-2.5 rounded-lg border ${tokens.border} ${tokens.pageBg} text-sm focus:outline-none focus:ring-2 focus:ring-slate-400`}
                />
              </label>

              {error && (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 ${tokens.accentBg} ${tokens.accentText} ${tokens.accentHover}`}
              >
                <span>{submitting ? 'Submitting...' : block.buttonLabel || 'Submit Request'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
