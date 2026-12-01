import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { IndustryType, PageDocument } from '../types/page';
import { ResilientImage } from './ResilientImage';

interface OverviewHubProps {
  pages: PageDocument[];
  onSelectPage: (slug: string) => void;
  onOpenSubscribe: () => void;
  onOpenAdmin: () => void;
}

type CategoryFilter = 'all' | 'wellness' | 'dining' | 'hospitality' | 'creative';

const CATEGORY_MAP: Record<IndustryType, CategoryFilter> = {
  clinic: 'wellness',
  dental: 'wellness',
  fitness: 'wellness',
  massage: 'wellness',
  spa: 'wellness',
  salon: 'wellness',
  hotels: 'hospitality',
  resort: 'hospitality',
  realestate: 'hospitality',
  restaurant: 'dining',
  catering: 'dining',
  cafe: 'dining',
  bakery: 'dining',
  architecture: 'creative',
  photography: 'creative',
  custom: 'hospitality',
};

export function OverviewHub({
  pages,
  onSelectPage,
  onOpenSubscribe,
  onOpenAdmin,
}: OverviewHubProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const publishedPages = pages.filter((p) => p.published);
  const filteredPages =
    filter === 'all'
      ? publishedPages
      : publishedPages.filter((p) => CATEGORY_MAP[p.industry] === filter);

  return (
    <div className="min-h-screen bg-[#F5F5F4] text-stone-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
        {/* Hero Statement */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-stone-200 pb-10">
          <div className="lg:col-span-8 space-y-4">
            <p className="text-xs sm:text-sm font-medium text-[#1E3A8A]">
              Multi-Industry &amp; Multi-Domain Studio · 15 Live Templates · 18 Block Types
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-balance">
              Bespoke industry pages built from modular content blocks
            </h1>
            <p className="text-base sm:text-lg text-stone-600 max-w-2xl leading-relaxed">
              Explore live responsive templates across healthcare, hospitality, dining, wellness, architecture, real estate, and photography—each powered by 10+ modular blocks, SEO controls, and standalone cPanel export.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-2.5">
            <button
              type="button"
              onClick={onOpenSubscribe}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-stone-300 bg-white text-stone-800 text-sm font-semibold hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Plans &amp; Subscribe</span>
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1E3A8A] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open Admin Studio</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Industry Pages Grid with Filter Tabs */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
                Live Industry Pages
              </h2>
              <span className="text-xs text-stone-500 tabular-nums">
                {filteredPages.length} shown
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-200/75 rounded-lg self-start sm:self-auto">
              {(
                [
                  { id: 'all', label: 'All Industries' },
                  { id: 'wellness', label: 'Care & Wellness' },
                  { id: 'dining', label: 'Dining & Bakery' },
                  { id: 'hospitality', label: 'Hotels & Estates' },
                  { id: 'creative', label: 'Architecture & Studio' },
                ] as { id: CategoryFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    filter === tab.id
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPages.map((page, idx) => {
              const headingBlock = page.blocks.find((b) => b.type === 'heading');
              const sliderBlock = page.blocks.find((b) => b.type === 'heroSlider');
              const previewImg =
                headingBlock && headingBlock.type === 'heading'
                  ? headingBlock.imageUrl
                  : sliderBlock && sliderBlock.type === 'heroSlider'
                  ? sliderBlock.slides[0]?.imageUrl
                  : undefined;
              const isLead = idx === 0 && filter === 'all';

              return (
                <article
                  key={page.slug}
                  className={`rounded-xl border border-stone-200 bg-white overflow-hidden flex flex-col justify-between transition-colors hover:border-stone-400 ${
                    isLead ? 'md:col-span-2 lg:col-span-2' : ''
                  }`}
                >
                  <div>
                    <div className={`${isLead ? 'aspect-[21/9]' : 'aspect-[16/10]'} w-full overflow-hidden bg-stone-100`}>
                      <ResilientImage
                        src={previewImg}
                        alt={page.name}
                        priority={idx < 3}
                        className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                      />
                    </div>
                    <div className="p-5 sm:p-6 space-y-2">
                      <div className="flex items-center gap-2 text-xs text-stone-500">
                        <span className="capitalize font-medium text-stone-700">
                          {page.industry}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{page.blocks.length} blocks</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">/p/{page.slug}</span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-stone-900">
                        {page.name}
                      </h3>
                      <p className="text-sm text-stone-600 leading-relaxed">
                        {page.tagline}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 sm:px-6 pb-5 pt-2">
                    <button
                      type="button"
                      onClick={() => onSelectPage(page.slug)}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#1E3A8A] hover:underline"
                    >
                      <span>Open {page.name}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
