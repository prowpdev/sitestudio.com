import { useState, type ChangeEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BadgeDollarSign,
  ChevronDown,
  ChevronRight,
  Columns3,
  Film,
  GalleryHorizontal,
  GripVertical,
  Heading,
  HelpCircle,
  Image as ImageIcon,
  Images,
  LayoutGrid,
  LayoutList,
  ListOrdered,
  Megaphone,
  MessageSquare,
  Plus,
  ShoppingBag,
  SlidersHorizontal,
  Star,
  Tag,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import type { BlockType, GalleryItem, PageBlock } from '../types/page';
import { STUDIO_ASSETS } from '../data/defaultPages';
import { ResilientImage } from './ResilientImage';

interface AdminBlockEditorProps {
  blocks: PageBlock[];
  authToken: string;
  pageSlug?: string;
  onChange: (nextBlocks: PageBlock[]) => void;
}

const BLOCK_TYPE_LABELS: Record<BlockType, string> = {
  heading: 'Heading & Hero',
  heroSlider: 'Hero Banner Slider',
  text: 'Text & Highlights',
  image: 'Feature Image',
  gallery: 'Image Gallery',
  masonryGallery: 'Masonry Gallery',
  imageSlider: 'Image Slider',
  cardsSlider: 'Cards Slider',
  tabbedShowcase: 'Tabbed Menu / Index',
  timelineSteps: 'Process & Steps',
  pricingTiers: 'Pricing Tiers',
  promoBanner: 'Promo Section',
  ctaBanner: 'CTA Banner',
  productCards: 'Product Cards',
  faqAccordion: 'FAQ Accordion',
  googleTestimonials: 'Google Reviews',
  media: 'Embedded Media',
  cta: 'Inquiry Form',
};

export function AdminBlockEditor({
  blocks,
  authToken,
  pageSlug,
  onChange,
}: AdminBlockEditorProps) {
  const [expandedId, setExpandedId] = useState<string | null>(blocks[0]?.id ?? null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState('');

  function moveBlock(from: number, to: number) {
    if (to < 0 || to >= blocks.length || from === to) return;
    const next = [...blocks];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next);
  }

  function updateBlock(index: number, updated: PageBlock) {
    const next = [...blocks];
    next[index] = updated;
    onChange(next);
  }

  function removeBlock(index: number) {
    const removed = blocks[index];
    const next = blocks.filter((_, idx) => idx !== index);
    if (expandedId === removed?.id) {
      setExpandedId(next[0]?.id ?? null);
    }
    onChange(next);
  }

  function createBlockForType(type: BlockType): PageBlock {
    const id = `${type}-${Date.now().toString(36)}`;
    switch (type) {
      case 'heading':
        return {
          id,
          type: 'heading',
          eyebrow: 'Section Eyebrow',
          title: 'New Headline Section',
          subtitle: 'Add supporting copy describing your service or offer.',
          ctaLabel: 'Learn More',
          ctaTarget: '#cta',
          imageUrl: STUDIO_ASSETS[0].url,
          imageAlt: 'Featured scene',
          alignment: 'split',
        };
      case 'heroSlider':
        return {
          id,
          type: 'heroSlider',
          slides: [
            {
              id: `${id}-s1`,
              eyebrow: 'Featured Highlight',
              title: 'Primary Hero Slide Headline',
              subtitle: 'Crisp value statement paired with full-width photography.',
              ctaLabel: 'Explore Offer',
              ctaTarget: '#cta',
              imageUrl: STUDIO_ASSETS[0].url,
              imageAlt: 'Hero slide 1',
            },
            {
              id: `${id}-s2`,
              eyebrow: 'Secondary Experience',
              title: 'Second Slide Showcase',
              subtitle: 'Highlight another signature service or private booking option.',
              ctaLabel: 'Book Visit',
              ctaTarget: '#cta',
              imageUrl: STUDIO_ASSETS[2].url,
              imageAlt: 'Hero slide 2',
            },
          ],
        };
      case 'text':
        return {
          id,
          type: 'text',
          heading: 'Editorial Text Section',
          body: 'Write clear, descriptive paragraphs outlining your value proposition, hospitality standards, or clinical capabilities.',
          highlights: [
            { label: 'Key Metric', value: '100%', detail: 'Verified quality standard' },
            { label: 'Availability', value: 'Daily', detail: 'Morning through evening hours' },
            { label: 'Location', value: 'On-Site', detail: 'Direct access for guests' },
          ],
        };
      case 'image':
        return {
          id,
          type: 'image',
          url: STUDIO_ASSETS[5].url,
          alt: 'Showcase photography',
          caption: 'Descriptive caption for the featured photograph.',
          aspect: '16:9',
        };
      case 'gallery':
        return {
          id,
          type: 'gallery',
          title: 'Visual Gallery',
          subtitle: 'Curated spaces and seasonal highlights.',
          layout: 'grid',
          items: [
            {
              id: `${id}-1`,
              url: STUDIO_ASSETS[1].url,
              alt: 'Gallery photo 1',
              caption: 'Primary Space',
              tag: 'Featured',
            },
            {
              id: `${id}-2`,
              url: STUDIO_ASSETS[2].url,
              alt: 'Gallery photo 2',
              caption: 'Secondary Lounge',
              tag: 'Detail',
            },
          ],
        };
      case 'masonryGallery':
        return {
          id,
          type: 'masonryGallery',
          title: 'Masonry Visual Collection',
          subtitle: 'Staggered editorial frames showcasing spaces and details.',
          items: [
            {
              id: `${id}-m1`,
              url: STUDIO_ASSETS[0].url,
              alt: 'Masonry frame 1',
              caption: 'Reception & Arrival',
              tag: 'Architecture',
              aspect: 'portrait',
            },
            {
              id: `${id}-m2`,
              url: STUDIO_ASSETS[3].url,
              alt: 'Masonry frame 2',
              caption: 'Outdoor Terrace',
              tag: 'Exterior',
              aspect: 'landscape',
            },
            {
              id: `${id}-m3`,
              url: STUDIO_ASSETS[5].url,
              alt: 'Masonry frame 3',
              caption: 'Seasonal Craft Detail',
              tag: 'Detail',
              aspect: 'square',
            },
          ],
        };
      case 'imageSlider':
        return {
          id,
          type: 'imageSlider',
          title: 'Interactive Space Slider',
          subtitle: 'Step through full-width views with thumbnail navigation.',
          slides: [
            {
              id: `${id}-is1`,
              url: STUDIO_ASSETS[1].url,
              alt: 'Slide 1',
              caption: 'Main Guest Environment',
              tag: 'View 01',
            },
            {
              id: `${id}-is2`,
              url: STUDIO_ASSETS[4].url,
              alt: 'Slide 2',
              caption: 'Private Dining & Lounge Setup',
              tag: 'View 02',
            },
          ],
        };
      case 'cardsSlider':
        return {
          id,
          type: 'cardsSlider',
          title: 'Signature Offerings',
          subtitle: 'Scroll horizontally to browse curated packages and experiences.',
          cards: [
            {
              id: `${id}-c1`,
              kicker: 'Featured Package',
              title: 'Signature Experience',
              description: 'Comprehensive session or stay designed for full comfort and care.',
              meta: '90 min · Popular',
              imageUrl: STUDIO_ASSETS[2].url,
              imageAlt: 'Card 1',
              ctaLabel: 'Request Booking',
              ctaTarget: '#cta',
            },
            {
              id: `${id}-c2`,
              kicker: 'Private Group',
              title: 'Tailored Group Session',
              description: 'Dedicated coordination and private lounge access for small groups.',
              meta: 'Custom · Private',
              imageUrl: STUDIO_ASSETS[4].url,
              imageAlt: 'Card 2',
              ctaLabel: 'Inquire Now',
              ctaTarget: '#cta',
            },
            {
              id: `${id}-c3`,
              kicker: 'Seasonal Offer',
              title: 'Extended Retreat',
              description: 'Multi-part seasonal itinerary with guided follow-up.',
              meta: 'Full Day',
              imageUrl: STUDIO_ASSETS[3].url,
              imageAlt: 'Card 3',
              ctaLabel: 'Learn More',
              ctaTarget: '#cta',
            },
          ],
        };
      case 'googleTestimonials':
        return {
          id,
          type: 'googleTestimonials',
          title: 'Verified Google Reviews',
          subtitle: 'Recent feedback shared by verified guests and clients.',
          businessName: 'Verified Business Profile',
          overallRating: 4.9,
          reviewCount: 248,
          items: [
            {
              id: `${id}-r1`,
              author: 'Hannah Mercer',
              role: 'Verified Local Guide',
              rating: 5,
              dateLabel: '2 weeks ago',
              quote:
                'Seamless booking from start to finish, calm architectural environment, and attentive follow-up.',
            },
            {
              id: `${id}-r2`,
              author: 'David Chen',
              role: 'Verified Client',
              rating: 5,
              dateLabel: '1 month ago',
              quote:
                'Every detail felt intentional and unhurried. Transparent pricing and zero waiting.',
            },
            {
              id: `${id}-r3`,
              author: 'Elena Rostova',
              role: 'Verified Guest',
              rating: 5,
              dateLabel: '2 months ago',
              quote:
                'One of the cleanest, best-organized experiences we have booked this year.',
            },
          ],
        };
      case 'media':
        return {
          id,
          type: 'media',
          title: 'Virtual Walkthrough & Media',
          description: 'Link a YouTube/Vimeo video or showcase an interactive poster tour.',
          mediaType: 'tour',
          embedUrl: '',
          posterUrl: STUDIO_ASSETS[3].url,
          durationLabel: '2 min Preview',
        };
      case 'promoBanner':
        return {
          id,
          type: 'promoBanner',
          eyebrow: 'Limited Seasonal Offer',
          title: 'Complimentary Upgrade on Direct Bookings',
          description: 'Use this promotional offer code when scheduling your appointment or reservation.',
          offerCode: 'SEASON15',
          validUntil: 'Limited Time',
          ctaLabel: 'Claim Offer',
          ctaTarget: '#cta',
          imageUrl: STUDIO_ASSETS[0].url,
          imageAlt: 'Promotional highlight',
          variant: 'accent',
        };
      case 'ctaBanner':
        return {
          id,
          type: 'ctaBanner',
          eyebrow: 'Direct Reservations',
          title: 'Ready to schedule your visit?',
          description: 'Connect directly with our team for confirmed dates and transparent pricing.',
          primaryLabel: 'Book Availability',
          primaryTarget: '#cta',
          secondaryLabel: 'View Hours',
          secondaryTarget: '#page-footer',
          highlights: ['Same-Day Confirmation', 'Transparent Pricing', 'Flexible Dates'],
          layout: 'split',
        };
      case 'productCards':
        return {
          id,
          type: 'productCards',
          title: 'Curated Offerings & Packages',
          subtitle: 'Select any item below to pre-fill an order or consultation inquiry.',
          columns: 3,
          items: [
            {
              id: `${id}-p1`,
              category: 'Signature',
              title: 'Featured Starter Package',
              description: 'Comprehensive introductory offering designed for first-time guests.',
              price: '$145',
              compareAtPrice: '$180',
              badge: 'Popular',
              imageUrl: STUDIO_ASSETS[10]?.url || STUDIO_ASSETS[0].url,
              imageAlt: 'Featured product package',
              ctaLabel: 'Select Option',
              ctaTarget: '#cta',
            },
            {
              id: `${id}-p2`,
              category: 'Collection',
              title: 'Artisan Reserve Edition',
              description: 'Small-batch seasonal release crafted with natural regional ingredients.',
              price: '$68',
              imageUrl: STUDIO_ASSETS[11]?.url || STUDIO_ASSETS[2].url,
              imageAlt: 'Artisan edition product',
              ctaLabel: 'Order Now',
              ctaTarget: '#cta',
            },
            {
              id: `${id}-p3`,
              category: 'Gift Voucher',
              title: 'Private Experience Pass',
              description: 'Redeemable year-round for appointments, tastings, or studio goods.',
              price: '$220',
              badge: 'Gift Ready',
              imageUrl: STUDIO_ASSETS[12]?.url || STUDIO_ASSETS[4].url,
              imageAlt: 'Private experience gift voucher',
              ctaLabel: 'Request Gift',
              ctaTarget: '#cta',
            },
          ],
        };
      case 'pricingTiers':
        return {
          id,
          type: 'pricingTiers',
          title: 'Transparent Plans & Memberships',
          subtitle: 'Compare curated tiers or package engagements tailored to your timeline.',
          billingNote: 'Flexible monthly terms',
          tiers: [
            {
              id: `${id}-t1`,
              name: 'Essential Tier',
              price: '$145',
              cadence: 'per session',
              tagline: 'Core experience covering discovery, consultation, and standard deliverables.',
              features: [
                'Dedicated 60-minute consultation',
                'Written action & care summary',
                'Priority calendar scheduling',
              ],
              ctaLabel: 'Select Essential',
              ctaTarget: '#cta',
            },
            {
              id: `${id}-t2`,
              name: 'Signature Membership',
              price: '$320',
              cadence: 'per month',
              badge: 'Most Popular',
              featured: true,
              tagline: 'Comprehensive ongoing care with priority turnaround and quarterly reviews.',
              features: [
                'Unlimited priority check-ins',
                'Custom diagnostics & tailored plan',
                '15% savings on add-on services',
                'Dedicated concierge contact',
              ],
              ctaLabel: 'Select Signature',
              ctaTarget: '#cta',
            },
            {
              id: `${id}-t3`,
              name: 'Private Retainer',
              price: '$640',
              cadence: 'per quarter',
              tagline: 'Full-scope concierge engagement for families, teams, or multi-site projects.',
              features: [
                'Private after-hours access',
                'Annual comprehensive review',
                'Shareable guest passes included',
              ],
              ctaLabel: 'Inquire Retainer',
              ctaTarget: '#cta',
            },
          ],
        };
      case 'faqAccordion':
        return {
          id,
          type: 'faqAccordion',
          title: 'Frequently Asked Questions',
          subtitle: 'Clear answers on scheduling, preparation, and booking policies.',
          items: [
            {
              id: `${id}-q1`,
              category: 'Scheduling',
              question: 'How far in advance should we book an appointment or consultation?',
              answer:
                'Standard visits can typically be accommodated within the same week, while private group events or full-day sessions are best reserved two to four weeks ahead.',
            },
            {
              id: `${id}-q2`,
              category: 'Preparation',
              question: 'What is included during an initial consultation?',
              answer:
                'Every first visit includes a structured intake review, transparent timeline and fee breakdown, and tailored next-step recommendations before committing.',
            },
            {
              id: `${id}-q3`,
              category: 'Policies',
              question: 'Can we reschedule or adjust our booking details later?',
              answer:
                'Yes. Appointments and reservations may be adjusted up to 24 hours in advance at no charge by replying to your confirmation.',
            },
          ],
        };
      case 'timelineSteps':
        return {
          id,
          type: 'timelineSteps',
          title: 'How Our Process Works',
          subtitle: 'A structured, predictable experience from first inquiry to follow-through.',
          layout: 'horizontal',
          steps: [
            {
              id: `${id}-st1`,
              stepNumber: '01',
              title: 'Initial Discovery',
              description: 'Share your goals, preferred dates, and key constraints in under two minutes.',
              duration: 'Day 1',
            },
            {
              id: `${id}-st2`,
              stepNumber: '02',
              title: 'Tailored Proposal',
              description: 'Receive a clear plan with transparent pricing, scope, and schedule options.',
              duration: '24 Hours',
            },
            {
              id: `${id}-st3`,
              stepNumber: '03',
              title: 'Dedicated Delivery',
              description: 'Experience unhurried execution led directly by our senior specialists.',
              duration: 'On-Site',
            },
            {
              id: `${id}-st4`,
              stepNumber: '04',
              title: 'Follow-Up & Care',
              description: 'Ongoing guidance and documentation to sustain long-term results.',
              duration: 'Ongoing',
            },
          ],
        };
      case 'tabbedShowcase':
        return {
          id,
          type: 'tabbedShowcase',
          title: 'Curated Directory & Menu',
          subtitle: 'Switch categories below to inspect detailed offerings and pricing.',
          tabs: [
            {
              id: `${id}-tb1`,
              label: 'Signature Offerings',
              summary: 'Our most-requested foundational treatments, dishes, or services.',
              items: [
                {
                  id: `${id}-e1`,
                  title: 'Foundational Session',
                  detail: 'Complete introductory assessment and tailored execution.',
                  meta: '$145',
                  badge: '60 min',
                },
                {
                  id: `${id}-e2`,
                  title: 'Extended Experience',
                  detail: 'Deep-dive itinerary with personalized follow-up documentation.',
                  meta: '$230',
                  badge: '90 min',
                },
              ],
            },
            {
              id: `${id}-tb2`,
              label: 'Seasonal & Private',
              summary: 'Limited-run releases and private group configurations.',
              items: [
                {
                  id: `${id}-e3`,
                  title: 'Seasonal Tasting or Intensive',
                  detail: 'Available quarterly with bespoke add-on pairings.',
                  meta: '$285',
                  badge: 'Limited',
                },
                {
                  id: `${id}-e4`,
                  title: 'Private Group Reserve',
                  detail: 'Dedicated team hosting for up to eight guests.',
                  meta: 'Custom',
                  badge: 'By Request',
                },
              ],
            },
          ],
        };
      case 'cta':
        return {
          id,
          type: 'cta',
          title: 'Request Information or Availability',
          description: 'Invite visitors to submit a booking or inquiry directly from this page.',
          buttonLabel: 'Send Inquiry',
          inquiryLabel: 'Preferred Date or Request Type',
        };
    }
  }

  function addBlock(type: BlockType) {
    const newBlock = createBlockForType(type);
    onChange([...blocks, newBlock]);
    setExpandedId(newBlock.id);
  }

  async function handleFileUpload(
    e: ChangeEvent<HTMLInputElement>,
    key: string,
    onUrlReady: (url: string) => void
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    if (file.size > 4 * 1024 * 1024) {
      setUploadError('Image must be 4 MB or smaller.');
      return;
    }

    setUploadingKey(key);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          filename: file.name,
          slug: pageSlug,
          dataUrl,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.url) {
        throw new Error(body.error || 'Image upload failed.');
      }
      onUrlReady(body.url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingKey(null);
      e.target.value = '';
    }
  }

  return (
    <div className="space-y-4">
      {uploadError && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
          {uploadError}
        </div>
      )}

      <div className="space-y-2.5">
        {blocks.map((block, index) => {
          const isOpen = expandedId === block.id;
          const summary = getBlockSummary(block);

          return (
            <div
              key={block.id}
              draggable
              onDragStart={() => setDragIndex(index)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null) {
                  moveBlock(dragIndex, index);
                  setDragIndex(null);
                }
              }}
              onDragEnd={() => setDragIndex(null)}
              className={`rounded-xl border bg-white transition-colors ${
                dragIndex === index ? 'border-slate-900 opacity-75' : 'border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : block.id)}
                  className="flex items-center gap-3 min-w-0 flex-1 text-left"
                >
                  <GripVertical className="w-4 h-4 text-slate-400 shrink-0 cursor-grab" />
                  <span className="w-7 h-7 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                    {renderBlockIcon(block.type)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-slate-900">
                        {BLOCK_TYPE_LABELS[block.type]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Block {index + 1}</span>
                    </div>
                    <p className="text-sm text-slate-600 truncate">{summary}</p>
                  </div>
                  {isOpen ? (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveBlock(index, index - 1)}
                    aria-label="Move block up"
                    className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === blocks.length - 1}
                    onClick={() => moveBlock(index, index + 1)}
                    aria-label="Move block down"
                    className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeBlock(index)}
                    aria-label="Delete block"
                    className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="border-t border-slate-200 p-4 sm:p-5 bg-slate-50/50 space-y-4">
                  <BlockFieldEditor
                    block={block}
                    uploadingKey={uploadingKey}
                    onUpload={handleFileUpload}
                    onChange={(nextBlock) => updateBlock(index, nextBlock)}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Pre-Built Block Strip */}
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-4 space-y-3">
        <p className="text-xs font-semibold text-slate-700">Add Pre-Built Modern Block</p>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(BLOCK_TYPE_LABELS) as BlockType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => addBlock(type)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{BLOCK_TYPE_LABELS[type]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function renderBlockIcon(type: BlockType) {
  switch (type) {
    case 'heading':
      return <Heading className="w-3.5 h-3.5" />;
    case 'heroSlider':
      return <SlidersHorizontal className="w-3.5 h-3.5" />;
    case 'text':
      return <Type className="w-3.5 h-3.5" />;
    case 'image':
      return <ImageIcon className="w-3.5 h-3.5" />;
    case 'gallery':
      return <Images className="w-3.5 h-3.5" />;
    case 'masonryGallery':
      return <LayoutGrid className="w-3.5 h-3.5" />;
    case 'imageSlider':
      return <GalleryHorizontal className="w-3.5 h-3.5" />;
    case 'cardsSlider':
      return <Columns3 className="w-3.5 h-3.5" />;
    case 'tabbedShowcase':
      return <LayoutList className="w-3.5 h-3.5" />;
    case 'timelineSteps':
      return <ListOrdered className="w-3.5 h-3.5" />;
    case 'pricingTiers':
      return <BadgeDollarSign className="w-3.5 h-3.5" />;
    case 'promoBanner':
      return <Tag className="w-3.5 h-3.5" />;
    case 'ctaBanner':
      return <Megaphone className="w-3.5 h-3.5" />;
    case 'productCards':
      return <ShoppingBag className="w-3.5 h-3.5" />;
    case 'faqAccordion':
      return <HelpCircle className="w-3.5 h-3.5" />;
    case 'googleTestimonials':
      return <Star className="w-3.5 h-3.5" />;
    case 'media':
      return <Film className="w-3.5 h-3.5" />;
    case 'cta':
      return <MessageSquare className="w-3.5 h-3.5" />;
  }
}

function getBlockSummary(block: PageBlock): string {
  switch (block.type) {
    case 'heading':
      return block.title;
    case 'heroSlider':
      return `${block.slides.length} hero slides (${block.slides[0]?.title || 'Empty'})`;
    case 'text':
      return block.heading;
    case 'image':
      return block.caption || block.alt || block.url;
    case 'gallery':
      return `${block.title} (${block.items.length} images)`;
    case 'masonryGallery':
      return `${block.title} (${block.items.length} masonry frames)`;
    case 'imageSlider':
      return `${block.title} (${block.slides.length} slides)`;
    case 'cardsSlider':
      return `${block.title} (${block.cards.length} cards)`;
    case 'tabbedShowcase':
      return `${block.title} (${block.tabs.length} tabs)`;
    case 'timelineSteps':
      return `${block.title} (${block.steps.length} steps)`;
    case 'pricingTiers':
      return `${block.title} (${block.tiers.length} tiers)`;
    case 'promoBanner':
      return `${block.title}${block.offerCode ? ` · Code ${block.offerCode}` : ''}`;
    case 'ctaBanner':
      return `${block.title} (${block.primaryLabel})`;
    case 'productCards':
      return `${block.title} (${block.items.length} products)`;
    case 'faqAccordion':
      return `${block.title} (${block.items.length} questions)`;
    case 'googleTestimonials':
      return `${block.title} (${block.overallRating.toFixed(1)}★ · ${block.items.length} reviews)`;
    case 'media':
      return block.title;
    case 'cta':
      return block.title;
  }
}

function ImageSelectorField({
  label,
  value,
  uploadKey,
  uploadingKey,
  onUpload,
  onChange,
}: {
  label: string;
  value: string;
  uploadKey: string;
  uploadingKey: string | null;
  onUpload: (
    e: ChangeEvent<HTMLInputElement>,
    key: string,
    onUrlReady: (url: string) => void
  ) => void;
  onChange: (url: string) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-700">{label}</span>
        <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer">
          <Upload className="w-3 h-3" />
          <span>{uploadingKey === uploadKey ? 'Uploading...' : 'Upload Image'}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={(e) => onUpload(e, uploadKey, onChange)}
          />
        </label>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        <div className="sm:col-span-2 aspect-video rounded-md overflow-hidden border border-slate-200 bg-slate-100">
          <ResilientImage src={value} alt="Preview" className="w-full h-full object-cover" />
        </div>
        <div className="sm:col-span-6">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/src/assets/images/... or https://..."
            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>
        <div className="sm:col-span-4">
          <select
            value={STUDIO_ASSETS.some((a) => a.url === value) ? value : ''}
            onChange={(e) => {
              if (e.target.value) onChange(e.target.value);
            }}
            className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-slate-900"
          >
            <option value="">Choose studio preset...</option>
            {STUDIO_ASSETS.map((asset) => (
              <option key={asset.id} value={asset.url}>
                {asset.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

function BlockFieldEditor({
  block,
  uploadingKey,
  onUpload,
  onChange,
}: {
  block: PageBlock;
  uploadingKey: string | null;
  onUpload: (
    e: ChangeEvent<HTMLInputElement>,
    key: string,
    onUrlReady: (url: string) => void
  ) => void;
  onChange: (next: PageBlock) => void;
}) {
  switch (block.type) {
    case 'heading':
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Eyebrow Label</span>
              <input
                type="text"
                value={block.eyebrow}
                onChange={(e) => onChange({ ...block, eyebrow: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Layout Alignment</span>
              <select
                value={block.alignment}
                onChange={(e) =>
                  onChange({
                    ...block,
                    alignment: e.target.value as 'split' | 'center' | 'editorial',
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              >
                <option value="split">Split (Text + Side Hero Image)</option>
                <option value="editorial">Left Editorial</option>
                <option value="center">Centered Statement</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Main Headline</span>
            <input
              type="text"
              value={block.title}
              onChange={(e) => onChange({ ...block, title: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Subtitle</span>
            <textarea
              rows={2}
              value={block.subtitle}
              onChange={(e) => onChange({ ...block, subtitle: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Primary CTA Label</span>
              <input
                type="text"
                value={block.ctaLabel}
                onChange={(e) => onChange({ ...block, ctaLabel: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Image Alt Description</span>
              <input
                type="text"
                value={block.imageAlt || ''}
                onChange={(e) => onChange({ ...block, imageAlt: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
          </div>
          <ImageSelectorField
            label="Hero Image"
            value={block.imageUrl || ''}
            uploadKey={`${block.id}-hero`}
            uploadingKey={uploadingKey}
            onUpload={onUpload}
            onChange={(url) => onChange({ ...block, imageUrl: url })}
          />
        </div>
      );

    case 'heroSlider':
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700">
              Hero Slides ({block.slides.length})
            </span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...block,
                  slides: [
                    ...block.slides,
                    {
                      id: `hs-${Date.now().toString(36)}`,
                      eyebrow: 'Featured Slide',
                      title: 'New Hero Slide',
                      subtitle: 'Supporting headline copy.',
                      ctaLabel: 'Explore',
                      ctaTarget: '#cta',
                      imageUrl: STUDIO_ASSETS[block.slides.length % STUDIO_ASSETS.length].url,
                      imageAlt: 'Hero slide image',
                    },
                  ],
                })
              }
              className="text-xs font-medium text-slate-800 hover:underline"
            >
              + Add Slide
            </button>
          </div>

          {block.slides.map((slide, idx) => (
            <div key={slide.id} className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 tabular-nums">
                  Slide {idx + 1}
                </span>
                {block.slides.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...block,
                        slides: block.slides.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1 text-slate-400 hover:text-red-600"
                    aria-label="Remove slide"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={slide.eyebrow}
                  onChange={(e) => {
                    const next = [...block.slides];
                    next[idx] = { ...slide, eyebrow: e.target.value };
                    onChange({ ...block, slides: next });
                  }}
                  placeholder="Eyebrow"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  value={slide.ctaLabel}
                  onChange={(e) => {
                    const next = [...block.slides];
                    next[idx] = { ...slide, ctaLabel: e.target.value };
                    onChange({ ...block, slides: next });
                  }}
                  placeholder="CTA Label"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                />
              </div>
              <input
                type="text"
                value={slide.title}
                onChange={(e) => {
                  const next = [...block.slides];
                  next[idx] = { ...slide, title: e.target.value };
                  onChange({ ...block, slides: next });
                }}
                placeholder="Slide Title"
                className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 text-sm"
              />
              <textarea
                rows={2}
                value={slide.subtitle}
                onChange={(e) => {
                  const next = [...block.slides];
                  next[idx] = { ...slide, subtitle: e.target.value };
                  onChange({ ...block, slides: next });
                }}
                placeholder="Slide Subtitle"
                className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
              />
              <ImageSelectorField
                label="Slide Background Image"
                value={slide.imageUrl}
                uploadKey={`${slide.id}-bg`}
                uploadingKey={uploadingKey}
                onUpload={onUpload}
                onChange={(url) => {
                  const next = [...block.slides];
                  next[idx] = { ...slide, imageUrl: url };
                  onChange({ ...block, slides: next });
                }}
              />
            </div>
          ))}
        </div>
      );

    case 'text':
      return (
        <div className="space-y-4">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Section Heading</span>
            <input
              type="text"
              value={block.heading}
              onChange={(e) => onChange({ ...block, heading: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Body Copy</span>
            <textarea
              rows={4}
              value={block.body}
              onChange={(e) => onChange({ ...block, body: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">Highlight Metrics</span>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...block,
                    highlights: [
                      ...block.highlights,
                      { label: 'Metric', value: 'Value', detail: 'Short context' },
                    ],
                  })
                }
                className="text-xs font-medium text-slate-700 hover:text-slate-900"
              >
                + Add Metric
              </button>
            </div>
            <div className="space-y-2">
              {block.highlights.map((hl, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={hl.label}
                    onChange={(e) => {
                      const next = [...block.highlights];
                      next[idx] = { ...hl, label: e.target.value };
                      onChange({ ...block, highlights: next });
                    }}
                    placeholder="Label"
                    className="sm:col-span-3 px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-xs"
                  />
                  <input
                    type="text"
                    value={hl.value}
                    onChange={(e) => {
                      const next = [...block.highlights];
                      next[idx] = { ...hl, value: e.target.value };
                      onChange({ ...block, highlights: next });
                    }}
                    placeholder="Value"
                    className="sm:col-span-3 px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-xs font-semibold"
                  />
                  <input
                    type="text"
                    value={hl.detail}
                    onChange={(e) => {
                      const next = [...block.highlights];
                      next[idx] = { ...hl, detail: e.target.value };
                      onChange({ ...block, highlights: next });
                    }}
                    placeholder="Context"
                    className="sm:col-span-5 px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-xs"
                  />
                  <button
                    type="button"
                    aria-label="Remove metric"
                    onClick={() =>
                      onChange({
                        ...block,
                        highlights: block.highlights.filter((_, i) => i !== idx),
                      })
                    }
                    className="sm:col-span-1 p-1.5 text-slate-400 hover:text-red-600 justify-self-end"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    case 'image':
      return (
        <div className="space-y-4">
          <ImageSelectorField
            label="Image Source"
            value={block.url}
            uploadKey={`${block.id}-img`}
            uploadingKey={uploadingKey}
            onUpload={onUpload}
            onChange={(url) => onChange({ ...block, url })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-xs font-medium text-slate-700">Alt Text</span>
              <input
                type="text"
                value={block.alt}
                onChange={(e) => onChange({ ...block, alt: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Aspect Ratio</span>
              <select
                value={block.aspect}
                onChange={(e) =>
                  onChange({ ...block, aspect: e.target.value as '16:9' | '4:3' | '21:9' })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              >
                <option value="16:9">16:9 Widescreen</option>
                <option value="4:3">4:3 Editorial</option>
                <option value="21:9">21:9 Panoramic</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Caption</span>
            <input
              type="text"
              value={block.caption}
              onChange={(e) => onChange({ ...block, caption: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>
        </div>
      );

    case 'gallery':
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Gallery Title</span>
              <input
                type="text"
                value={block.title}
                onChange={(e) => onChange({ ...block, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Grid Layout</span>
              <select
                value={block.layout}
                onChange={(e) =>
                  onChange({ ...block, layout: e.target.value as 'bento' | 'grid' | 'strip' })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              >
                <option value="bento">Asymmetric Bento</option>
                <option value="grid">3-Column Grid</option>
                <option value="strip">Horizontal Strip</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Gallery Subtitle</span>
            <input
              type="text"
              value={block.subtitle}
              onChange={(e) => onChange({ ...block, subtitle: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">
                Gallery Items ({block.items.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  const nextItem: GalleryItem = {
                    id: `item-${Date.now().toString(36)}`,
                    url: STUDIO_ASSETS[block.items.length % STUDIO_ASSETS.length].url,
                    alt: 'New gallery image',
                    caption: 'New gallery view',
                    tag: 'Highlight',
                  };
                  onChange({ ...block, items: [...block.items, nextItem] });
                }}
                className="text-xs font-medium text-slate-800 hover:underline"
              >
                + Add Photo
              </button>
            </div>

            {block.items.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-lg border border-slate-200 bg-white p-3 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600 tabular-nums">
                    Photo {idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => {
                        const next = [...block.items];
                        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                        onChange({ ...block, items: next });
                      }}
                      className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30"
                      aria-label="Move photo up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === block.items.length - 1}
                      onClick={() => {
                        const next = [...block.items];
                        [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                        onChange({ ...block, items: next });
                      }}
                      className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30"
                      aria-label="Move photo down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...block,
                          items: block.items.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1 text-slate-400 hover:text-red-600"
                      aria-label="Remove photo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <ImageSelectorField
                  label="Photo URL"
                  value={item.url}
                  uploadKey={`${item.id}-upload`}
                  uploadingKey={uploadingKey}
                  onUpload={onUpload}
                  onChange={(url) => {
                    const next = [...block.items];
                    next[idx] = { ...item, url };
                    onChange({ ...block, items: next });
                  }}
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={item.caption}
                    onChange={(e) => {
                      const next = [...block.items];
                      next[idx] = { ...item, caption: e.target.value };
                      onChange({ ...block, items: next });
                    }}
                    placeholder="Caption"
                    className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                  />
                  <input
                    type="text"
                    value={item.alt}
                    onChange={(e) => {
                      const next = [...block.items];
                      next[idx] = { ...item, alt: e.target.value };
                      onChange({ ...block, items: next });
                    }}
                    placeholder="Alt description"
                    className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                  />
                  <input
                    type="text"
                    value={item.tag || ''}
                    onChange={(e) => {
                      const next = [...block.items];
                      next[idx] = { ...item, tag: e.target.value };
                      onChange({ ...block, items: next });
                    }}
                    placeholder="Label (e.g., Floor 2)"
                    className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'masonryGallery':
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Masonry Title</span>
              <input
                type="text"
                value={block.title}
                onChange={(e) => onChange({ ...block, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Subtitle</span>
              <input
                type="text"
                value={block.subtitle}
                onChange={(e) => onChange({ ...block, subtitle: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">
                Masonry Frames ({block.items.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...block,
                    items: [
                      ...block.items,
                      {
                        id: `ms-${Date.now().toString(36)}`,
                        url: STUDIO_ASSETS[block.items.length % STUDIO_ASSETS.length].url,
                        alt: 'Masonry photo',
                        caption: 'Architectural Detail',
                        tag: 'Studio',
                        aspect: 'portrait',
                      },
                    ],
                  })
                }
                className="text-xs font-medium text-slate-800 hover:underline"
              >
                + Add Masonry Frame
              </button>
            </div>

            {block.items.map((item, idx) => (
              <div key={item.id} className="rounded-lg border border-slate-200 bg-white p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600 tabular-nums">
                    Frame {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...block,
                        items: block.items.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1 text-slate-400 hover:text-red-600"
                    aria-label="Remove masonry item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <ImageSelectorField
                  label="Photo URL"
                  value={item.url}
                  uploadKey={`${item.id}-ms`}
                  uploadingKey={uploadingKey}
                  onUpload={onUpload}
                  onChange={(url) => {
                    const next = [...block.items];
                    next[idx] = { ...item, url };
                    onChange({ ...block, items: next });
                  }}
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={item.caption}
                    onChange={(e) => {
                      const next = [...block.items];
                      next[idx] = { ...item, caption: e.target.value };
                      onChange({ ...block, items: next });
                    }}
                    placeholder="Caption"
                    className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                  />
                  <input
                    type="text"
                    value={item.tag || ''}
                    onChange={(e) => {
                      const next = [...block.items];
                      next[idx] = { ...item, tag: e.target.value };
                      onChange({ ...block, items: next });
                    }}
                    placeholder="Tag"
                    className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                  />
                  <select
                    value={item.aspect}
                    onChange={(e) => {
                      const next = [...block.items];
                      next[idx] = {
                        ...item,
                        aspect: e.target.value as 'portrait' | 'landscape' | 'square',
                      };
                      onChange({ ...block, items: next });
                    }}
                    className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs bg-white"
                  >
                    <option value="portrait">Portrait (3:4)</option>
                    <option value="landscape">Landscape (4:3)</option>
                    <option value="square">Square (1:1)</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'imageSlider':
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Slider Title</span>
              <input
                type="text"
                value={block.title}
                onChange={(e) => onChange({ ...block, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Subtitle</span>
              <input
                type="text"
                value={block.subtitle}
                onChange={(e) => onChange({ ...block, subtitle: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700">
              Carousel Slides ({block.slides.length})
            </span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...block,
                  slides: [
                    ...block.slides,
                    {
                      id: `isl-${Date.now().toString(36)}`,
                      url: STUDIO_ASSETS[block.slides.length % STUDIO_ASSETS.length].url,
                      alt: 'Carousel slide',
                      caption: 'New Slide Caption',
                      tag: `Slide ${block.slides.length + 1}`,
                    },
                  ],
                })
              }
              className="text-xs font-medium text-slate-800 hover:underline"
            >
              + Add Slide
            </button>
          </div>
          {block.slides.map((slide, idx) => (
            <div key={slide.id} className="rounded-lg border border-slate-200 bg-white p-3 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 tabular-nums">
                  Slide {idx + 1}
                </span>
                {block.slides.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...block,
                        slides: block.slides.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1 text-slate-400 hover:text-red-600"
                    aria-label="Remove slide"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <ImageSelectorField
                label="Slide Image"
                value={slide.url}
                uploadKey={`${slide.id}-isl`}
                uploadingKey={uploadingKey}
                onUpload={onUpload}
                onChange={(url) => {
                  const next = [...block.slides];
                  next[idx] = { ...slide, url };
                  onChange({ ...block, slides: next });
                }}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={slide.caption}
                  onChange={(e) => {
                    const next = [...block.slides];
                    next[idx] = { ...slide, caption: e.target.value };
                    onChange({ ...block, slides: next });
                  }}
                  placeholder="Caption"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  value={slide.tag || ''}
                  onChange={(e) => {
                    const next = [...block.slides];
                    next[idx] = { ...slide, tag: e.target.value };
                    onChange({ ...block, slides: next });
                  }}
                  placeholder="Tag"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      );

    case 'cardsSlider':
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Cards Section Title</span>
              <input
                type="text"
                value={block.title}
                onChange={(e) => onChange({ ...block, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Subtitle</span>
              <input
                type="text"
                value={block.subtitle}
                onChange={(e) => onChange({ ...block, subtitle: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700">
              Slider Cards ({block.cards.length})
            </span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...block,
                  cards: [
                    ...block.cards,
                    {
                      id: `card-${Date.now().toString(36)}`,
                      kicker: 'Featured',
                      title: 'New Offering Card',
                      description: 'Describe what this package or service includes.',
                      meta: 'Custom',
                      imageUrl: STUDIO_ASSETS[block.cards.length % STUDIO_ASSETS.length].url,
                      imageAlt: 'Offering preview',
                      ctaLabel: 'Inquire',
                      ctaTarget: '#cta',
                    },
                  ],
                })
              }
              className="text-xs font-medium text-slate-800 hover:underline"
            >
              + Add Card
            </button>
          </div>

          {block.cards.map((card, idx) => (
            <div key={card.id} className="rounded-lg border border-slate-200 bg-white p-3 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 tabular-nums">
                  Card {idx + 1}
                </span>
                {block.cards.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...block,
                        cards: block.cards.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1 text-slate-400 hover:text-red-600"
                    aria-label="Remove card"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={card.kicker}
                  onChange={(e) => {
                    const next = [...block.cards];
                    next[idx] = { ...card, kicker: e.target.value };
                    onChange({ ...block, cards: next });
                  }}
                  placeholder="Kicker"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  value={card.meta}
                  onChange={(e) => {
                    const next = [...block.cards];
                    next[idx] = { ...card, meta: e.target.value };
                    onChange({ ...block, cards: next });
                  }}
                  placeholder="Meta (e.g., 90 min)"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  value={card.ctaLabel}
                  onChange={(e) => {
                    const next = [...block.cards];
                    next[idx] = { ...card, ctaLabel: e.target.value };
                    onChange({ ...block, cards: next });
                  }}
                  placeholder="CTA Label"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                />
              </div>
              <input
                type="text"
                value={card.title}
                onChange={(e) => {
                  const next = [...block.cards];
                  next[idx] = { ...card, title: e.target.value };
                  onChange({ ...block, cards: next });
                }}
                placeholder="Card Title"
                className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 text-sm"
              />
              <textarea
                rows={2}
                value={card.description}
                onChange={(e) => {
                  const next = [...block.cards];
                  next[idx] = { ...card, description: e.target.value };
                  onChange({ ...block, cards: next });
                }}
                placeholder="Description"
                className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
              />
              <ImageSelectorField
                label="Card Image"
                value={card.imageUrl}
                uploadKey={`${card.id}-card`}
                uploadingKey={uploadingKey}
                onUpload={onUpload}
                onChange={(url) => {
                  const next = [...block.cards];
                  next[idx] = { ...card, imageUrl: url };
                  onChange({ ...block, cards: next });
                }}
              />
            </div>
          ))}
        </div>
      );

    case 'googleTestimonials':
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Section Heading</span>
              <input
                type="text"
                value={block.title}
                onChange={(e) => onChange({ ...block, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Google Profile Name</span>
              <input
                type="text"
                value={block.businessName}
                onChange={(e) => onChange({ ...block, businessName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block space-y-1 sm:col-span-1">
              <span className="text-xs font-medium text-slate-700">Rating (1–5)</span>
              <input
                type="number"
                step="0.1"
                min="1"
                max="5"
                value={block.overallRating}
                onChange={(e) =>
                  onChange({ ...block, overallRating: Number(e.target.value) || 4.9 })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm tabular-nums"
              />
            </label>
            <label className="block space-y-1 sm:col-span-1">
              <span className="text-xs font-medium text-slate-700">Review Count</span>
              <input
                type="number"
                min="1"
                value={block.reviewCount}
                onChange={(e) =>
                  onChange({ ...block, reviewCount: Number(e.target.value) || 1 })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm tabular-nums"
              />
            </label>
            <label className="block space-y-1 sm:col-span-1">
              <span className="text-xs font-medium text-slate-700">Subtitle</span>
              <input
                type="text"
                value={block.subtitle}
                onChange={(e) => onChange({ ...block, subtitle: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700">
              Reviews ({block.items.length})
            </span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...block,
                  items: [
                    ...block.items,
                    {
                      id: `rev-${Date.now().toString(36)}`,
                      author: 'New Reviewer',
                      role: 'Verified Guest',
                      rating: 5,
                      dateLabel: '1 week ago',
                      quote: 'Share verified client feedback here.',
                    },
                  ],
                })
              }
              className="text-xs font-medium text-slate-800 hover:underline"
            >
              + Add Review
            </button>
          </div>

          {block.items.map((rev, idx) => (
            <div key={rev.id} className="rounded-lg border border-slate-200 bg-white p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 tabular-nums">
                  Review {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...block,
                      items: block.items.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-1 text-slate-400 hover:text-red-600"
                  aria-label="Remove review"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={rev.author}
                  onChange={(e) => {
                    const next = [...block.items];
                    next[idx] = { ...rev, author: e.target.value };
                    onChange({ ...block, items: next });
                  }}
                  placeholder="Reviewer Name"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  value={rev.role}
                  onChange={(e) => {
                    const next = [...block.items];
                    next[idx] = { ...rev, role: e.target.value };
                    onChange({ ...block, items: next });
                  }}
                  placeholder="Context / Role"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  value={rev.dateLabel}
                  onChange={(e) => {
                    const next = [...block.items];
                    next[idx] = { ...rev, dateLabel: e.target.value };
                    onChange({ ...block, items: next });
                  }}
                  placeholder="e.g., 2 weeks ago"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                />
              </div>
              <textarea
                rows={2}
                value={rev.quote}
                onChange={(e) => {
                  const next = [...block.items];
                  next[idx] = { ...rev, quote: e.target.value };
                  onChange({ ...block, items: next });
                }}
                placeholder="Review text"
                className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
              />
            </div>
          ))}
        </div>
      );

    case 'media':
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Media Title</span>
              <input
                type="text"
                value={block.title}
                onChange={(e) => onChange({ ...block, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Media Type</span>
              <select
                value={block.mediaType}
                onChange={(e) =>
                  onChange({ ...block, mediaType: e.target.value as 'video' | 'tour' })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              >
                <option value="tour">Virtual Walkthrough</option>
                <option value="video">Video Showcase</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Description</span>
            <textarea
              rows={2}
              value={block.description}
              onChange={(e) => onChange({ ...block, description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">
                YouTube or Vimeo URL (Optional)
              </span>
              <input
                type="url"
                value={block.embedUrl}
                onChange={(e) => onChange({ ...block, embedUrl: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-mono"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Duration Label</span>
              <input
                type="text"
                value={block.durationLabel}
                onChange={(e) => onChange({ ...block, durationLabel: e.target.value })}
                placeholder="3 min Tour"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
          </div>
          <ImageSelectorField
            label="Poster Image (shown when no video URL is set)"
            value={block.posterUrl}
            uploadKey={`${block.id}-poster`}
            uploadingKey={uploadingKey}
            onUpload={onUpload}
            onChange={(url) => onChange({ ...block, posterUrl: url })}
          />
        </div>
      );

    case 'promoBanner':
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Eyebrow Label</span>
              <input
                type="text"
                value={block.eyebrow}
                onChange={(e) => onChange({ ...block, eyebrow: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Promo Layout Style</span>
              <select
                value={block.variant}
                onChange={(e) =>
                  onChange({
                    ...block,
                    variant: e.target.value as 'accent' | 'split' | 'minimal',
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              >
                <option value="accent">Solid Accent Banner</option>
                <option value="split">Split Card + Side Image</option>
                <option value="minimal">Subtle Tinted Card</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Offer Headline</span>
            <input
              type="text"
              value={block.title}
              onChange={(e) => onChange({ ...block, title: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Offer Details</span>
            <textarea
              rows={2}
              value={block.description}
              onChange={(e) => onChange({ ...block, description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Promo Code</span>
              <input
                type="text"
                value={block.offerCode || ''}
                onChange={(e) => onChange({ ...block, offerCode: e.target.value })}
                placeholder="SEASON15"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-mono"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Validity Note</span>
              <input
                type="text"
                value={block.validUntil || ''}
                onChange={(e) => onChange({ ...block, validUntil: e.target.value })}
                placeholder="Through Spring"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">CTA Label</span>
              <input
                type="text"
                value={block.ctaLabel}
                onChange={(e) => onChange({ ...block, ctaLabel: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Target Section</span>
              <input
                type="text"
                value={block.ctaTarget}
                onChange={(e) => onChange({ ...block, ctaTarget: e.target.value })}
                placeholder="#cta"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-mono"
              />
            </label>
          </div>
          {block.variant === 'split' && (
            <ImageSelectorField
              label="Split Promo Feature Image"
              value={block.imageUrl || ''}
              uploadKey={`${block.id}-promo`}
              uploadingKey={uploadingKey}
              onUpload={onUpload}
              onChange={(url) => onChange({ ...block, imageUrl: url })}
            />
          )}
        </div>
      );

    case 'ctaBanner':
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Eyebrow</span>
              <input
                type="text"
                value={block.eyebrow}
                onChange={(e) => onChange({ ...block, eyebrow: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Alignment</span>
              <select
                value={block.layout}
                onChange={(e) =>
                  onChange({ ...block, layout: e.target.value as 'centered' | 'split' })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              >
                <option value="split">Split (Copy Left · Buttons Right)</option>
                <option value="centered">Centered Feature Banner</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Banner Headline</span>
            <input
              type="text"
              value={block.title}
              onChange={(e) => onChange({ ...block, title: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Supporting Copy</span>
            <textarea
              rows={2}
              value={block.description}
              onChange={(e) => onChange({ ...block, description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Primary Button Label</span>
              <input
                type="text"
                value={block.primaryLabel}
                onChange={(e) => onChange({ ...block, primaryLabel: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Primary Target (#section)</span>
              <input
                type="text"
                value={block.primaryTarget}
                onChange={(e) => onChange({ ...block, primaryTarget: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-mono"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Secondary Button Label (Optional)</span>
              <input
                type="text"
                value={block.secondaryLabel || ''}
                onChange={(e) => onChange({ ...block, secondaryLabel: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Secondary Target (#section)</span>
              <input
                type="text"
                value={block.secondaryTarget || ''}
                onChange={(e) => onChange({ ...block, secondaryTarget: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-mono"
              />
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">
              Inline Highlights (comma-separated, up to 4)
            </span>
            <input
              type="text"
              value={(block.highlights || []).join(', ')}
              onChange={(e) =>
                onChange({
                  ...block,
                  highlights: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .slice(0, 4),
                })
              }
              placeholder="Same-Week Visits, Transparent Pricing, Direct Booking"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>
        </div>
      );

    case 'productCards':
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-xs font-medium text-slate-700">Section Heading</span>
              <input
                type="text"
                value={block.title}
                onChange={(e) => onChange({ ...block, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Grid Columns</span>
              <select
                value={block.columns || 3}
                onChange={(e) =>
                  onChange({ ...block, columns: Number(e.target.value) === 2 ? 2 : 3 })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              >
                <option value={3}>3 Columns</option>
                <option value={2}>2 Columns</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Subtitle</span>
            <input
              type="text"
              value={block.subtitle}
              onChange={(e) => onChange({ ...block, subtitle: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>

          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700">
              Product / Service Cards ({block.items.length})
            </span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...block,
                  items: [
                    ...block.items,
                    {
                      id: `prod-${Date.now().toString(36)}`,
                      category: 'Featured',
                      title: 'New Offering',
                      description: 'Brief product or package description.',
                      price: '$120',
                      imageUrl: STUDIO_ASSETS[(block.items.length + 10) % STUDIO_ASSETS.length].url,
                      imageAlt: 'Product showcase',
                      ctaLabel: 'Select',
                      ctaTarget: '#cta',
                    },
                  ],
                })
              }
              className="text-xs font-medium text-slate-800 hover:underline"
            >
              + Add Product Card
            </button>
          </div>

          {block.items.map((item, idx) => (
            <div key={item.id} className="rounded-lg border border-slate-200 bg-white p-3 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 tabular-nums">
                  Product {idx + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => {
                      const next = [...block.items];
                      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                      onChange({ ...block, items: next });
                    }}
                    className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30"
                    aria-label="Move product up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === block.items.length - 1}
                    onClick={() => {
                      const next = [...block.items];
                      [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                      onChange({ ...block, items: next });
                    }}
                    className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30"
                    aria-label="Move product down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  {block.items.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...block,
                          items: block.items.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1 text-slate-400 hover:text-red-600"
                      aria-label="Remove product card"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  value={item.category}
                  onChange={(e) => {
                    const next = [...block.items];
                    next[idx] = { ...item, category: e.target.value };
                    onChange({ ...block, items: next });
                  }}
                  placeholder="Category"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  value={item.price}
                  onChange={(e) => {
                    const next = [...block.items];
                    next[idx] = { ...item, price: e.target.value };
                    onChange({ ...block, items: next });
                  }}
                  placeholder="Price ($145)"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs font-semibold tabular-nums"
                />
                <input
                  type="text"
                  value={item.compareAtPrice || ''}
                  onChange={(e) => {
                    const next = [...block.items];
                    next[idx] = { ...item, compareAtPrice: e.target.value };
                    onChange({ ...block, items: next });
                  }}
                  placeholder="Was ($180)"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs tabular-nums"
                />
                <input
                  type="text"
                  value={item.badge || ''}
                  onChange={(e) => {
                    const next = [...block.items];
                    next[idx] = { ...item, badge: e.target.value };
                    onChange({ ...block, items: next });
                  }}
                  placeholder="Status Tag (Popular)"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => {
                    const next = [...block.items];
                    next[idx] = { ...item, title: e.target.value };
                    onChange({ ...block, items: next });
                  }}
                  placeholder="Product Title"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  value={item.ctaLabel}
                  onChange={(e) => {
                    const next = [...block.items];
                    next[idx] = { ...item, ctaLabel: e.target.value };
                    onChange({ ...block, items: next });
                  }}
                  placeholder="Button Label (Order Kit)"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                />
              </div>

              <textarea
                rows={2}
                value={item.description}
                onChange={(e) => {
                  const next = [...block.items];
                  next[idx] = { ...item, description: e.target.value };
                  onChange({ ...block, items: next });
                }}
                placeholder="Product description"
                className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
              />

              <ImageSelectorField
                label="Product Photo"
                value={item.imageUrl}
                uploadKey={`${item.id}-prod`}
                uploadingKey={uploadingKey}
                onUpload={onUpload}
                onChange={(url) => {
                  const next = [...block.items];
                  next[idx] = { ...item, imageUrl: url };
                  onChange({ ...block, items: next });
                }}
              />
            </div>
          ))}
        </div>
      );

    case 'pricingTiers':
      return (
        <div className="space-y-4">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Section Heading</span>
            <input
              type="text"
              value={block.title}
              onChange={(e) => onChange({ ...block, title: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Subtitle</span>
              <input
                type="text"
                value={block.subtitle}
                onChange={(e) => onChange({ ...block, subtitle: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Billing Note (Optional)</span>
              <input
                type="text"
                value={block.billingNote || ''}
                onChange={(e) => onChange({ ...block, billingNote: e.target.value })}
                placeholder="e.g. Cancel anytime · HSA/FSA eligible"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700">
              Pricing Tiers ({block.tiers.length})
            </span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...block,
                  tiers: [
                    ...block.tiers,
                    {
                      id: `tier-${Date.now().toString(36)}`,
                      name: 'New Tier',
                      tagline: 'Outline scope and benefits included in this tier.',
                      price: '$195',
                      cadence: 'per visit',
                      featured: false,
                      features: ['Priority scheduling', 'Dedicated follow-up'],
                      ctaLabel: 'Select Tier',
                      ctaTarget: '#cta',
                    },
                  ],
                })
              }
              className="text-xs font-medium text-slate-800 hover:underline"
            >
              + Add Pricing Tier
            </button>
          </div>
          {block.tiers.map((tier, idx) => (
            <div key={tier.id} className="rounded-lg border border-slate-200 bg-white p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 tabular-nums">
                  Tier {idx + 1}
                </span>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(tier.featured)}
                      onChange={(e) => {
                        const next = [...block.tiers];
                        next[idx] = { ...tier, featured: e.target.checked };
                        onChange({ ...block, tiers: next });
                      }}
                      className="rounded border-slate-300"
                    />
                    <span>Featured</span>
                  </label>
                  {block.tiers.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...block,
                          tiers: block.tiers.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1 text-slate-400 hover:text-red-600"
                      aria-label="Remove tier"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  value={tier.name}
                  onChange={(e) => {
                    const next = [...block.tiers];
                    next[idx] = { ...tier, name: e.target.value };
                    onChange({ ...block, tiers: next });
                  }}
                  placeholder="Tier Name"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs font-medium"
                />
                <input
                  type="text"
                  value={tier.price}
                  onChange={(e) => {
                    const next = [...block.tiers];
                    next[idx] = { ...tier, price: e.target.value };
                    onChange({ ...block, tiers: next });
                  }}
                  placeholder="$240"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs font-semibold tabular-nums"
                />
                <input
                  type="text"
                  value={tier.cadence}
                  onChange={(e) => {
                    const next = [...block.tiers];
                    next[idx] = { ...tier, cadence: e.target.value };
                    onChange({ ...block, tiers: next });
                  }}
                  placeholder="per month"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  value={tier.badge || ''}
                  onChange={(e) => {
                    const next = [...block.tiers];
                    next[idx] = { ...tier, badge: e.target.value };
                    onChange({ ...block, tiers: next });
                  }}
                  placeholder="Badge (Optional)"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                />
              </div>
              <textarea
                rows={2}
                value={tier.tagline}
                onChange={(e) => {
                  const next = [...block.tiers];
                  next[idx] = { ...tier, tagline: e.target.value };
                  onChange({ ...block, tiers: next });
                }}
                placeholder="Tier summary"
                className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
              />
              <textarea
                rows={3}
                value={tier.features.join('\n')}
                onChange={(e) => {
                  const next = [...block.tiers];
                  next[idx] = {
                    ...tier,
                    features: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                  };
                  onChange({ ...block, tiers: next });
                }}
                placeholder="One feature per line"
                className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={tier.ctaLabel}
                  onChange={(e) => {
                    const next = [...block.tiers];
                    next[idx] = { ...tier, ctaLabel: e.target.value };
                    onChange({ ...block, tiers: next });
                  }}
                  placeholder="Button Label"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  value={tier.ctaTarget}
                  onChange={(e) => {
                    const next = [...block.tiers];
                    next[idx] = { ...tier, ctaTarget: e.target.value };
                    onChange({ ...block, tiers: next });
                  }}
                  placeholder="#cta"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs font-mono"
                />
              </div>
            </div>
          ))}
        </div>
      );

    case 'faqAccordion':
      return (
        <div className="space-y-4">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Section Heading</span>
            <input
              type="text"
              value={block.title}
              onChange={(e) => onChange({ ...block, title: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Subtitle</span>
            <input
              type="text"
              value={block.subtitle}
              onChange={(e) => onChange({ ...block, subtitle: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700">
              Questions ({block.items.length})
            </span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...block,
                  items: [
                    ...block.items,
                    {
                      id: `faq-${Date.now().toString(36)}`,
                      category: 'General',
                      question: 'New frequently asked question?',
                      answer: 'Provide a concise, transparent answer for visitors.',
                    },
                  ],
                })
              }
              className="text-xs font-medium text-slate-800 hover:underline"
            >
              + Add Question
            </button>
          </div>
          {block.items.map((item, idx) => (
            <div key={item.id} className="rounded-lg border border-slate-200 bg-white p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 tabular-nums">
                  Question {idx + 1}
                </span>
                {block.items.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...block,
                        items: block.items.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1 text-slate-400 hover:text-red-600"
                    aria-label="Remove question"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={item.category || ''}
                  onChange={(e) => {
                    const next = [...block.items];
                    next[idx] = { ...item, category: e.target.value };
                    onChange({ ...block, items: next });
                  }}
                  placeholder="Category"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  value={item.question}
                  onChange={(e) => {
                    const next = [...block.items];
                    next[idx] = { ...item, question: e.target.value };
                    onChange({ ...block, items: next });
                  }}
                  placeholder="Question"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs sm:col-span-2"
                />
              </div>
              <textarea
                rows={2}
                value={item.answer}
                onChange={(e) => {
                  const next = [...block.items];
                  next[idx] = { ...item, answer: e.target.value };
                  onChange({ ...block, items: next });
                }}
                placeholder="Answer"
                className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
              />
            </div>
          ))}
        </div>
      );

    case 'timelineSteps':
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-xs font-medium text-slate-700">Section Heading</span>
              <input
                type="text"
                value={block.title}
                onChange={(e) => onChange({ ...block, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Layout</span>
              <select
                value={block.layout || 'horizontal'}
                onChange={(e) =>
                  onChange({
                    ...block,
                    layout: e.target.value === 'vertical' ? 'vertical' : 'horizontal',
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              >
                <option value="horizontal">Horizontal Grid</option>
                <option value="vertical">Vertical Ledger</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Subtitle</span>
            <input
              type="text"
              value={block.subtitle}
              onChange={(e) => onChange({ ...block, subtitle: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700">
              Process Steps ({block.steps.length})
            </span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...block,
                  steps: [
                    ...block.steps,
                    {
                      id: `step-${Date.now().toString(36)}`,
                      stepNumber: String(block.steps.length + 1).padStart(2, '0'),
                      title: 'Next Phase',
                      duration: 'Timing',
                      description: 'Describe what happens in this phase.',
                      deliverable: 'Phase deliverable',
                    },
                  ],
                })
              }
              className="text-xs font-medium text-slate-800 hover:underline"
            >
              + Add Step
            </button>
          </div>
          {block.steps.map((step, idx) => (
            <div key={step.id} className="rounded-lg border border-slate-200 bg-white p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 tabular-nums">
                  Step {idx + 1}
                </span>
                {block.steps.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...block,
                        steps: block.steps.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1 text-slate-400 hover:text-red-600"
                    aria-label="Remove step"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  value={step.stepNumber}
                  onChange={(e) => {
                    const next = [...block.steps];
                    next[idx] = { ...step, stepNumber: e.target.value };
                    onChange({ ...block, steps: next });
                  }}
                  placeholder="01"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs tabular-nums"
                />
                <input
                  type="text"
                  value={step.title}
                  onChange={(e) => {
                    const next = [...block.steps];
                    next[idx] = { ...step, title: e.target.value };
                    onChange({ ...block, steps: next });
                  }}
                  placeholder="Step Title"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs sm:col-span-2"
                />
                <input
                  type="text"
                  value={step.duration}
                  onChange={(e) => {
                    const next = [...block.steps];
                    next[idx] = { ...step, duration: e.target.value };
                    onChange({ ...block, steps: next });
                  }}
                  placeholder="Duration (e.g., Week 1)"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
                />
              </div>
              <textarea
                rows={2}
                value={step.description}
                onChange={(e) => {
                  const next = [...block.steps];
                  next[idx] = { ...step, description: e.target.value };
                  onChange({ ...block, steps: next });
                }}
                placeholder="Step description"
                className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
              />
              <input
                type="text"
                value={step.deliverable || ''}
                onChange={(e) => {
                  const next = [...block.steps];
                  next[idx] = { ...step, deliverable: e.target.value };
                  onChange({ ...block, steps: next });
                }}
                placeholder="Key deliverable (optional)"
                className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 text-xs"
              />
            </div>
          ))}
        </div>
      );

    case 'tabbedShowcase':
      return (
        <div className="space-y-4">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Section Heading</span>
            <input
              type="text"
              value={block.title}
              onChange={(e) => onChange({ ...block, title: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Subtitle</span>
            <input
              type="text"
              value={block.subtitle}
              onChange={(e) => onChange({ ...block, subtitle: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700">
              Showcase Tabs ({block.tabs.length})
            </span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...block,
                  tabs: [
                    ...block.tabs,
                    {
                      id: `tab-${Date.now().toString(36)}`,
                      label: `Tab ${block.tabs.length + 1}`,
                      summary: 'Highlight specialized services or seasonal menus in this category.',
                      items: [
                        {
                          id: `ent-${Date.now().toString(36)}`,
                          title: 'Featured Item',
                          detail: 'Clear description of what guests or clients receive.',
                          meta: '$125',
                          badge: 'Popular',
                        },
                      ],
                    },
                  ],
                })
              }
              className="text-xs font-medium text-slate-800 hover:underline"
            >
              + Add Tab
            </button>
          </div>
          {block.tabs.map((tab, tIdx) => (
            <div key={tab.id} className="rounded-lg border border-slate-200 bg-white p-3 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 tabular-nums">
                  Tab {tIdx + 1}: {tab.label}
                </span>
                {block.tabs.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...block,
                        tabs: block.tabs.filter((_, i) => i !== tIdx),
                      })
                    }
                    className="p-1 text-slate-400 hover:text-red-600"
                    aria-label="Remove tab"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={tab.label}
                  onChange={(e) => {
                    const next = [...block.tabs];
                    next[tIdx] = { ...tab, label: e.target.value };
                    onChange({ ...block, tabs: next });
                  }}
                  placeholder="Tab Button Label"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs font-medium"
                />
                <input
                  type="text"
                  value={tab.summary || ''}
                  onChange={(e) => {
                    const next = [...block.tabs];
                    next[tIdx] = { ...tab, summary: e.target.value };
                    onChange({ ...block, tabs: next });
                  }}
                  placeholder="Tab Summary"
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs sm:col-span-2"
                />
              </div>
              <div className="space-y-2 border-t border-slate-100 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-500">
                    Items ({tab.items.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = [...block.tabs];
                      next[tIdx] = {
                        ...tab,
                        items: [
                          ...tab.items,
                          {
                            id: `ent-${Date.now().toString(36)}`,
                            title: 'New Item',
                            detail: 'Brief summary of this item.',
                            meta: '$95',
                            badge: '',
                          },
                        ],
                      };
                      onChange({ ...block, tabs: next });
                    }}
                    className="text-[11px] font-medium text-slate-700 hover:underline"
                  >
                    + Add Item
                  </button>
                </div>
                {tab.items.map((entry, eIdx) => (
                  <div key={entry.id} className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 items-center">
                    <input
                      type="text"
                      value={entry.title}
                      onChange={(e) => {
                        const nextTabs = [...block.tabs];
                        const nextItems = [...tab.items];
                        nextItems[eIdx] = { ...entry, title: e.target.value };
                        nextTabs[tIdx] = { ...tab, items: nextItems };
                        onChange({ ...block, tabs: nextTabs });
                      }}
                      placeholder="Title"
                      className="sm:col-span-3 px-2 py-1 rounded border border-slate-200 text-xs"
                    />
                    <input
                      type="text"
                      value={entry.detail}
                      onChange={(e) => {
                        const nextTabs = [...block.tabs];
                        const nextItems = [...tab.items];
                        nextItems[eIdx] = { ...entry, detail: e.target.value };
                        nextTabs[tIdx] = { ...tab, items: nextItems };
                        onChange({ ...block, tabs: nextTabs });
                      }}
                      placeholder="Detail"
                      className="sm:col-span-4 px-2 py-1 rounded border border-slate-200 text-xs"
                    />
                    <input
                      type="text"
                      value={entry.meta}
                      onChange={(e) => {
                        const nextTabs = [...block.tabs];
                        const nextItems = [...tab.items];
                        nextItems[eIdx] = { ...entry, meta: e.target.value };
                        nextTabs[tIdx] = { ...tab, items: nextItems };
                        onChange({ ...block, tabs: nextTabs });
                      }}
                      placeholder="$120"
                      className="sm:col-span-2 px-2 py-1 rounded border border-slate-200 text-xs tabular-nums"
                    />
                    <input
                      type="text"
                      value={entry.badge || ''}
                      onChange={(e) => {
                        const nextTabs = [...block.tabs];
                        const nextItems = [...tab.items];
                        nextItems[eIdx] = { ...entry, badge: e.target.value };
                        nextTabs[tIdx] = { ...tab, items: nextItems };
                        onChange({ ...block, tabs: nextTabs });
                      }}
                      placeholder="Badge"
                      className="sm:col-span-2 px-2 py-1 rounded border border-slate-200 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const nextTabs = [...block.tabs];
                        nextTabs[tIdx] = {
                          ...tab,
                          items: tab.items.filter((_, i) => i !== eIdx),
                        };
                        onChange({ ...block, tabs: nextTabs });
                      }}
                      className="sm:col-span-1 p-1 text-slate-400 hover:text-red-600 justify-self-end"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      );

    case 'cta':
      return (
        <div className="space-y-4">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Form Heading</span>
            <input
              type="text"
              value={block.title}
              onChange={(e) => onChange({ ...block, title: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Supporting Description</span>
            <textarea
              rows={2}
              value={block.description}
              onChange={(e) => onChange({ ...block, description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Submit Button Label</span>
              <input
                type="text"
                value={block.buttonLabel}
                onChange={(e) => onChange({ ...block, buttonLabel: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Detail Input Label</span>
              <input
                type="text"
                value={block.inquiryLabel}
                onChange={(e) => onChange({ ...block, inquiryLabel: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </label>
          </div>
        </div>
      );
  }
}
