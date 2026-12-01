import type { IndustryType, PageDocument, PaletteId } from '../types/page';

export const STUDIO_ASSETS = [
  {
    id: 'clinic',
    label: 'Clinic Reception & Oak Atrium',
    url: '/src/assets/images/hero_clinic_sanctuary_1796062342916.jpg',
    industry: 'clinic' as IndustryType,
  },
  {
    id: 'restaurant',
    label: 'Coastal Wood-Fired Dining Room',
    url: '/src/assets/images/hero_restaurant_dining_1796062343815.jpg',
    industry: 'restaurant' as IndustryType,
  },
  {
    id: 'hotels',
    label: 'Boutique Urban Hotel Lounge',
    url: '/src/assets/images/hero_boutique_hotel_1796062343264.jpg',
    industry: 'hotels' as IndustryType,
  },
  {
    id: 'resort',
    label: 'Oceanfront Infinity Pool & Villa',
    url: '/src/assets/images/hero_coastal_resort_1796062344308.jpg',
    industry: 'resort' as IndustryType,
  },
  {
    id: 'catering',
    label: 'Conservatory Banquet & Catering',
    url: '/src/assets/images/hero_catering_banquet_1796062344779.jpg',
    industry: 'catering' as IndustryType,
  },
  {
    id: 'culinary',
    label: 'Plated Seared Scallops & Citrus',
    url: '/src/assets/images/gallery_culinary_craft_1796062344854.jpg',
    industry: 'restaurant' as IndustryType,
  },
  {
    id: 'massage',
    label: 'Cedar Massage Suite & Shoji Light',
    url: '/src/assets/images/hero_massage_studio_1796076611274.jpg',
    industry: 'massage' as IndustryType,
  },
  {
    id: 'spa',
    label: 'Basalt Thermal Pool & Bathhouse',
    url: '/src/assets/images/hero_thermal_spa_1796076611860.jpg',
    industry: 'spa' as IndustryType,
  },
  {
    id: 'cafe',
    label: 'Walnut Espresso Bar & Roastery',
    url: '/src/assets/images/hero_artisan_cafe_1796076613094.jpg',
    industry: 'cafe' as IndustryType,
  },
  {
    id: 'salon',
    label: 'Botanical Salon & Arched Mirrors',
    url: '/src/assets/images/hero_botanical_salon_1796076613757.jpg',
    industry: 'salon' as IndustryType,
  },
];

export const SEED_VERSION_ISO = '2026-11-30T14:25:00.000Z';

export const DEFAULT_INDUSTRY_PAGES: PageDocument[] = [
  // 1. CLINIC: heroSlider -> text -> cardsSlider -> googleTestimonials -> media -> cta
  {
    slug: 'clinic',
    name: 'Alderbrook Clinic',
    industry: 'clinic',
    tagline: 'Preventive medicine, diagnostics & primary specialist care',
    published: true,
    theme: {
      palette: 'alabaster-teal',
      displayFont: 'sans',
    },
    seo: {
      title: 'Alderbrook Clinic — Preventive Medicine & Diagnostics',
      description:
        'Same-week primary care, executive health screening, and outpatient diagnostic imaging in a calm, daylight-filled medical sanctuary.',
      keywords:
        'preventive clinic, primary care physician, outpatient diagnostics, executive health assessment',
      ogTitle: 'Alderbrook Clinic — Preventive Medicine & Diagnostics',
      ogDescription:
        'Book primary care consultations, biomarker panels, and specialist referrals with zero waiting-room friction.',
      canonicalSlug: 'clinic',
      noIndex: false,
    },
    blocks: [
      {
        id: 'clinic-hero-slider',
        type: 'heroSlider',
        slides: [
          {
            id: 'cl-s1',
            eyebrow: 'Preventive Medicine · Seattle Waterfront',
            title: 'Thoughtful clinical care built around unhurried diagnostics',
            subtitle:
              'Board-certified internists, on-site blood chemistry, and ultrasound imaging under one roof with 45-minute appointment slots.',
            ctaLabel: 'Book Consultation',
            ctaTarget: '#clinic-cta',
            imageUrl: '/src/assets/images/hero_clinic_sanctuary_1796062342916.jpg',
            imageAlt: 'Sunlit travertine medical clinic lounge with oak acoustic walls',
          },
          {
            id: 'cl-s2',
            eyebrow: 'Executive Biomarker Lab · 24-Hour Results',
            title: 'Comprehensive metabolic and cardiovascular panels in one morning',
            subtitle:
              'Immediate blood draw, VO2 max testing, and physician debrief without multi-week hospital referrals.',
            ctaLabel: 'Schedule Executive Panel',
            ctaTarget: '#clinic-cta',
            imageUrl: '/src/assets/images/hero_boutique_hotel_1796062343264.jpg',
            imageAlt: 'Private consultation suite at Alderbrook Clinic',
          },
          {
            id: 'cl-s3',
            eyebrow: 'Integrative Recovery · Physical & Thermal Rehab',
            title: 'Collaborative care connecting internal medicine with mobility specialists',
            subtitle:
              'Coordinated rehab plans reviewed weekly by your primary physician, physical therapist, and nutritionist.',
            ctaLabel: 'Meet Our Care Team',
            ctaTarget: '#clinic-cta',
            imageUrl: '/src/assets/images/hero_massage_studio_1796076611274.jpg',
            imageAlt: 'Quiet physical therapy and recovery room',
          },
        ],
      },
      {
        id: 'clinic-overview',
        type: 'text',
        heading: '01. Integrated Primary Care & Longevity Diagnostics',
        body: 'Every patient begins with a comprehensive metabolic, cardiovascular, and musculoskeletal baseline. Rather than rushing through seven-minute checkups, our physicians review lab panels alongside nutritionists and physical therapists so treatment plans reflect your complete daily physiology.',
        highlights: [
          {
            label: 'Appointment Length',
            value: '45 min',
            detail: 'Standard primary & follow-up consultations',
          },
          {
            label: 'Lab Turnaround',
            value: '24 hrs',
            detail: 'On-site hematology & metabolic panel processing',
          },
          {
            label: 'Patient Satisfaction',
            value: '98.4%',
            detail: 'Verified post-visit surveys across 4,200 visits',
          },
        ],
      },
      {
        id: 'clinic-programs',
        type: 'cardsSlider',
        title: '02. Clinical Care Programs & Diagnostic Tracks',
        subtitle: 'Scroll through our preventive medicine, diagnostics, and specialist tracks.',
        cards: [
          {
            id: 'cl-c1',
            kicker: 'Primary Care',
            title: 'Comprehensive Annual Baseline',
            description: '65-biomarker blood panel, resting ECG, and 60-minute physician review.',
            meta: '60 min · Same-Week',
            imageUrl: '/src/assets/images/hero_clinic_sanctuary_1796062342916.jpg',
            imageAlt: 'Alderbrook primary care atrium',
            ctaLabel: 'Book Baseline',
            ctaTarget: '#clinic-cta',
          },
          {
            id: 'cl-c2',
            kicker: 'Cardiometabolic',
            title: 'Longevity & Lipid Assessment',
            description: 'ApoB, Lp(a), continuous glucose guidance, and cardiopulmonary screening.',
            meta: '24-Hr Labs',
            imageUrl: '/src/assets/images/hero_boutique_hotel_1796062343264.jpg',
            imageAlt: 'Executive consultation room',
            ctaLabel: 'Request Panel',
            ctaTarget: '#clinic-cta',
          },
          {
            id: 'cl-c3',
            kicker: 'Sports Medicine',
            title: 'Musculoskeletal & Ultrasound Rehab',
            description: 'Point-of-care diagnostic ultrasound paired with targeted physical therapy.',
            meta: '45 min · On-Site',
            imageUrl: '/src/assets/images/hero_massage_studio_1796076611274.jpg',
            imageAlt: 'Recovery suite',
            ctaLabel: 'Schedule Rehab',
            ctaTarget: '#clinic-cta',
          },
          {
            id: 'cl-c4',
            kicker: 'Preventive Recovery',
            title: 'Sleep & Stress Physiology Clinic',
            description: 'Home sleep apnea screening, cortisol curves, and autonomic recovery plans.',
            meta: '2-Week Track',
            imageUrl: '/src/assets/images/hero_thermal_spa_1796076611860.jpg',
            imageAlt: 'Restorative thermal unit',
            ctaLabel: 'Learn More',
            ctaTarget: '#clinic-cta',
          },
        ],
      },
      {
        id: 'clinic-reviews',
        type: 'googleTestimonials',
        title: '03. Patient Reviews & Clinical Outcomes',
        subtitle: 'Verified patient feedback on appointment depth, clarity, and lab turnaround.',
        businessName: 'Alderbrook Medical Clinic',
        overallRating: 4.9,
        reviewCount: 418,
        items: [
          {
            id: 'cl-r1',
            author: 'Dr. Naomi Takahashi',
            role: 'Primary Care Patient · 3 Years',
            rating: 5,
            dateLabel: '3 weeks ago',
            quote:
              'For the first time, my internist spent 45 full minutes walking through every lab trend and sleep metric without glancing at a clock.',
          },
          {
            id: 'cl-r2',
            author: 'Gregory Holloway',
            role: 'Executive Health Patient',
            rating: 5,
            dateLabel: '1 month ago',
            quote:
              'Blood work was drawn at 8:15 AM and my physician messaged a clear action plan by 9:00 AM the next morning.',
          },
          {
            id: 'cl-r3',
            author: 'Priya Subramanian',
            role: 'Sports Rehab Patient',
            rating: 5,
            dateLabel: '2 months ago',
            quote:
              'The calm daylight reception and on-site diagnostic ultrasound saved me weeks of bouncing between separate hospital buildings.',
          },
        ],
      },
      {
        id: 'clinic-media',
        type: 'media',
        title: '04. Inside Our Diagnostic & Preventive Care Workflow',
        description:
          'Take a brief guided walk through our phlebotomy lab, ultrasound suites, and collaborative physician debrief rooms.',
        mediaType: 'tour',
        embedUrl: '',
        posterUrl: '/src/assets/images/hero_clinic_sanctuary_1796062342916.jpg',
        durationLabel: '3 min Clinic Walkthrough',
      },
      {
        id: 'clinic-cta',
        type: 'cta',
        title: 'Schedule Your New Patient Assessment',
        description:
          'Select your preferred visit window and our care coordinator will confirm insurance eligibility and physician availability within two business hours.',
        buttonLabel: 'Request Appointment',
        inquiryLabel: 'Preferred Date or Specialty (e.g., Executive Physical)',
      },
    ],
    createdAt: SEED_VERSION_ISO,
    updatedAt: SEED_VERSION_ISO,
  },

  // 2. RESTAURANT: heading -> imageSlider -> text -> cardsSlider -> googleTestimonials -> cta
  {
    slug: 'restaurant',
    name: 'Osteria Sorella',
    industry: 'restaurant',
    tagline: 'Wood-fired coastal dining, handmade pasta & cellar wines',
    published: true,
    theme: {
      palette: 'obsidian-amber',
      displayFont: 'serif',
    },
    seo: {
      title: 'Osteria Sorella — Wood-Fired Coastal Dining & Wine Bar',
      description:
        'Seasonal coastal cuisine cooked over white oak embers, handmade daily pasta, and low-intervention coastal wines served nightly by the harbor.',
      keywords:
        'wood-fired restaurant, coastal dining, tasting menu, private dining, seafood restaurant',
      ogTitle: 'Osteria Sorella — Wood-Fired Coastal Dining',
      ogDescription:
        'Reserve an intimate walnut table or chef counter seat overlooking the open hearth and evening tide.',
      canonicalSlug: 'restaurant',
      noIndex: false,
    },
    blocks: [
      {
        id: 'rest-hero',
        type: 'heading',
        eyebrow: 'Harborfront Dining · Open Hearth & Cellar',
        title: 'Live-fire coastal cooking rooted in tide, grain, and smoke',
        subtitle:
          'Nightly tasting and à la carte menus built around line-caught shellfish, heritage wheat pasta, and biodynamic coastal cellars.',
        ctaLabel: 'Reserve a Table',
        ctaTarget: '#rest-cta',
        imageUrl: '/src/assets/images/hero_restaurant_dining_1796062343815.jpg',
        imageAlt:
          'Warm wood-fired coastal restaurant dining room at dusk with walnut tables and open hearth',
        alignment: 'split',
      },
      {
        id: 'rest-slider',
        type: 'imageSlider',
        title: '01. From the Hearth & Dining Room',
        subtitle: 'Browse seasonal plates, twilight harbor tables, and our private cellar dining room.',
        slides: [
          {
            id: 'rs-sl1',
            url: '/src/assets/images/gallery_culinary_craft_1796062344854.jpg',
            alt: 'Pan-seared diver scallops with charred citrus on black slate',
            caption: 'Dayboat Scallops, Charred Blood Orange & Smoked Parsnip Purée',
            tag: 'Course 02 · Hearth',
          },
          {
            id: 'rs-sl2',
            url: '/src/assets/images/hero_restaurant_dining_1796062343815.jpg',
            alt: 'Evening harbor dining room with glowing hearth',
            caption: 'Main Harbor Dining Room & Chef Hearth Counter at Dusk',
            tag: '48 Seats · Nightly',
          },
          {
            id: 'rs-sl3',
            url: '/src/assets/images/hero_catering_banquet_1796062344779.jpg',
            alt: 'Private conservatory dining table for celebratory suppers',
            caption: 'The Glass Conservatory Private Dining Table',
            tag: 'Private Events · Up to 24',
          },
        ],
      },
      {
        id: 'rest-story',
        type: 'text',
        heading: '02. From the Morning Boat to the White Oak Hearth',
        body: 'Our kitchen writes the evening menu at 2:00 PM once dayboat captains dock at Pier 14. Cold-water scallops, wild sea bream, and coastal greens meet aged white oak embers, while our pasta room rolls extruded chitarra and saffron tajarin before every service.',
        highlights: [
          {
            label: 'Dinner Service',
            value: '5:30–10:30 PM',
            detail: 'Wednesday through Sunday nightly seatings',
          },
          {
            label: 'Tasting Menu',
            value: '6 Courses',
            detail: '$125 per guest · Optional cellar pairing $75',
          },
          {
            label: 'Cellar List',
            value: '210 Labels',
            detail: 'Coastal volcanic & low-intervention vintages',
          },
        ],
      },
      {
        id: 'rest-menus',
        type: 'cardsSlider',
        title: '03. Nightly Dining Formats & Cellar Experiences',
        subtitle: 'Choose between counter tasting menus, harbor seating, or private cellar suppers.',
        cards: [
          {
            id: 'rs-c1',
            kicker: 'Chef Counter',
            title: 'Six-Course Hearth Tasting',
            description: 'Front-row counter seating beside the oak fire with seasonal shellfish courses.',
            meta: '$125 / Guest',
            imageUrl: '/src/assets/images/gallery_culinary_craft_1796062344854.jpg',
            imageAlt: 'Plated scallop tasting dish',
            ctaLabel: 'Request Counter Seat',
            ctaTarget: '#rest-cta',
          },
          {
            id: 'rs-c2',
            kicker: 'Main Room',
            title: 'À La Carte Harbor Dining',
            description: 'Wood-roasted whole fish, handmade pasta, and coastal raw bar selections.',
            meta: 'Wed – Sun',
            imageUrl: '/src/assets/images/hero_restaurant_dining_1796062343815.jpg',
            imageAlt: 'Harborfront walnut dining tables',
            ctaLabel: 'Book Table',
            ctaTarget: '#rest-cta',
          },
          {
            id: 'rs-c3',
            kicker: 'Private Room',
            title: 'Sommelier Cellar Dinner',
            description: 'Multi-course family-style feast for 10 to 24 guests with dedicated sommelier.',
            meta: '10–24 Guests',
            imageUrl: '/src/assets/images/hero_catering_banquet_1796062344779.jpg',
            imageAlt: 'Private dining table setup',
            ctaLabel: 'Inquire Private Dining',
            ctaTarget: '#rest-cta',
          },
        ],
      },
      {
        id: 'rest-reviews',
        type: 'googleTestimonials',
        title: '04. Guest Reviews on Google',
        subtitle: 'What diners say about our open hearth, pasta, and coastal wine pairings.',
        businessName: 'Osteria Sorella',
        overallRating: 4.9,
        reviewCount: 642,
        items: [
          {
            id: 'rs-r1',
            author: 'Camille Laurent',
            role: 'Local Guide · 42 Reviews',
            rating: 5,
            dateLabel: '1 week ago',
            quote:
              'The charred citrus scallops and saffron tajarin are unforgettable. Watching the cooks tend the white oak embers makes the whole room glow.',
          },
          {
            id: 'rs-r2',
            author: 'Thomas Lindqvist',
            role: 'Verified Diner',
            rating: 5,
            dateLabel: '3 weeks ago',
            quote:
              'Booked the 6-course tasting with volcanic wine pairings for our anniversary—service pacing was effortless from raw bar to espresso.',
          },
          {
            id: 'rs-r3',
            author: 'Maya Al-Mansoor',
            role: 'Private Dining Host',
            rating: 5,
            dateLabel: '1 month ago',
            quote:
              'Hosted an 18-person executive dinner in the conservatory room. Dietary accommodations were handled seamlessly without separate bland plates.',
          },
        ],
      },
      {
        id: 'rest-cta',
        type: 'cta',
        title: 'Request an Evening Table or Chef Counter Seat',
        description:
          'Let us know your preferred date, party size, and any dietary notes. Our maître d’ confirms reservations promptly.',
        buttonLabel: 'Request Reservation',
        inquiryLabel: 'Date, Time & Party Size (e.g., Friday 7:30 PM · 4 Guests)',
      },
    ],
    createdAt: SEED_VERSION_ISO,
    updatedAt: SEED_VERSION_ISO,
  },

  // 3. HOTELS: heroSlider -> cardsSlider -> masonryGallery -> text -> cta
  {
    slug: 'hotels',
    name: 'The Mercer House',
    industry: 'hotels',
    tagline: 'Architectural urban hotel & private executive suites',
    published: true,
    theme: {
      palette: 'stone-cobalt',
      displayFont: 'sans',
    },
    seo: {
      title: 'The Mercer House — Boutique Architectural City Hotel',
      description:
        'Soundproof limestone suites, private workspace lounges, and 24-hour concierge hospitality in the heart of the arts and financial district.',
      keywords:
        'boutique hotel, urban suites, business travel hotel, architectural hotel, luxury accommodations',
      ogTitle: 'The Mercer House — Boutique Architectural City Hotel',
      ogDescription:
        'Reserve sunlit corner suites and private salon access designed for extended stays and focused work.',
      canonicalSlug: 'hotels',
      noIndex: false,
    },
    blocks: [
      {
        id: 'hotel-hero-slider',
        type: 'heroSlider',
        slides: [
          {
            id: 'ht-s1',
            eyebrow: 'Downtown Arts District · 64 Private Suites',
            title: 'Quiet limestone suites tailored for unhurried city stays',
            subtitle:
              'Floor-to-ceiling acoustic glazing, bespoke oak millwork, and a residents-only sky lounge above the skyline.',
            ctaLabel: 'Check Suite Availability',
            ctaTarget: '#hotel-cta',
            imageUrl: '/src/assets/images/hero_boutique_hotel_1796062343264.jpg',
            imageAlt: 'Boutique city hotel suite lounge with honed limestone walls',
          },
          {
            id: 'ht-s2',
            eyebrow: '18th Floor Residents Salon · Open 24/7',
            title: 'Private espresso, library tables, and evening aperitif service',
            subtitle:
              'Exclusively reserved for registered hotel guests—ideal for quiet morning calls or twilight reading.',
            ctaLabel: 'Explore Residents Access',
            ctaTarget: '#hotel-cta',
            imageUrl: '/src/assets/images/hero_restaurant_dining_1796062343815.jpg',
            imageAlt: 'Evening hospitality bar and residents lounge',
          },
        ],
      },
      {
        id: 'hotel-suites-slider',
        type: 'cardsSlider',
        title: '01. Suite Categories & Extended-Stay Residences',
        subtitle: 'Compare square footage, skyline aspects, and dedicated study layouts.',
        cards: [
          {
            id: 'ht-c1',
            kicker: 'Floors 6–12',
            title: 'Atelier King Studio',
            description: 'Honed travertine bath, custom oak desk, and triple-glazed courtyard views.',
            meta: '460 sq ft · From $340',
            imageUrl: '/src/assets/images/hero_boutique_hotel_1796062343264.jpg',
            imageAlt: 'Atelier King Studio interior',
            ctaLabel: 'Check Dates',
            ctaTarget: '#hotel-cta',
          },
          {
            id: 'ht-c2',
            kicker: 'Floors 14–20',
            title: 'Skyline Corner Suite',
            description: 'Wraparound floor-to-ceiling windows, separate living salon, and soaking tub.',
            meta: '720 sq ft · From $520',
            imageUrl: '/src/assets/images/hero_clinic_sanctuary_1796062342916.jpg',
            imageAlt: 'Corner suite daylight seating',
            ctaLabel: 'Reserve Suite',
            ctaTarget: '#hotel-cta',
          },
          {
            id: 'ht-c3',
            kicker: 'Level 21',
            title: 'The Mercer Penthouse',
            description: 'Private dining table for six, pantry kitchen, and panoramic sunset terrace.',
            meta: '1,180 sq ft · From $940',
            imageUrl: '/src/assets/images/hero_catering_banquet_1796062344779.jpg',
            imageAlt: 'Penthouse dining terrace',
            ctaLabel: 'Inquire Penthouse',
            ctaTarget: '#hotel-cta',
          },
          {
            id: 'ht-c4',
            kicker: 'Wellness Add-On',
            title: 'Thermal Recovery Access',
            description: 'Complimentary morning circuit passes to our partner basalt bathhouse.',
            meta: 'Included · Direct',
            imageUrl: '/src/assets/images/hero_thermal_spa_1796076611860.jpg',
            imageAlt: 'Thermal pool access',
            ctaLabel: 'View Stay Perks',
            ctaTarget: '#hotel-cta',
          },
        ],
      },
      {
        id: 'hotel-masonry',
        type: 'masonryGallery',
        title: '02. Architecture, Lounges & Neighborhood Craft',
        subtitle: 'Warm timber, Belgian linen, and quiet hospitality details across the property.',
        items: [
          {
            id: 'ht-m1',
            url: '/src/assets/images/hero_boutique_hotel_1796062343264.jpg',
            alt: 'Skyline Corner Suite living lounge',
            caption: 'Skyline Corner Suite at Golden Hour',
            tag: 'Floors 14–20',
            aspect: 'portrait',
          },
          {
            id: 'ht-m2',
            url: '/src/assets/images/hero_artisan_cafe_1796076613094.jpg',
            alt: 'Morning espresso counter adjacent to hotel lobby',
            caption: 'Ground-Floor Specialty Espresso Bar',
            tag: 'Open 6:30 AM',
            aspect: 'landscape',
          },
          {
            id: 'ht-m3',
            url: '/src/assets/images/hero_restaurant_dining_1796062343815.jpg',
            alt: 'Lobby hearth supper bar',
            caption: 'Evening Hearth Bar & Nightcaps',
            tag: 'Lobby Level',
            aspect: 'square',
          },
          {
            id: 'ht-m4',
            url: '/src/assets/images/hero_clinic_sanctuary_1796062342916.jpg',
            alt: 'Private check-in gallery lounge',
            caption: 'Travertine Check-In & Concierge Desk',
            tag: '24-Hr Arrival',
            aspect: 'landscape',
          },
          {
            id: 'ht-m5',
            url: '/src/assets/images/hero_thermal_spa_1796076611860.jpg',
            alt: 'Basement hydrotherapy plunge suite',
            caption: 'Subterranean Thermal Plunge Access',
            tag: 'Residents Only',
            aspect: 'portrait',
          },
        ],
      },
      {
        id: 'hotel-amenities',
        type: 'text',
        heading: '03. Architectural Calm Above the Avenue',
        body: 'Designed for travelers who value restorative sleep and dedicated workspace separation, every suite pairs natural wool textiles and triple-pane glazing with high-speed symmetrical fiber, in-room espresso bars, and priority access to our 18th-floor reading salon.',
        highlights: [
          {
            label: 'Corner Suites',
            value: '580–940 sq ft',
            detail: 'Separate dining nook & ergonomic study desk',
          },
          {
            label: 'Acoustic Rating',
            value: 'STC 56',
            detail: 'Museum-grade triple glazing for complete quiet',
          },
          {
            label: 'Late Checkout',
            value: '2:00 PM',
            detail: 'Complimentary on all direct suite bookings',
          },
        ],
      },
      {
        id: 'hotel-cta',
        type: 'cta',
        title: 'Reserve Your Stay or Corporate Block',
        description:
          'Share your arrival dates and room preference. Direct reservations include breakfast for two and flexible 24-hour cancellation.',
        buttonLabel: 'Inquire About Dates',
        inquiryLabel: 'Check-In / Check-Out Dates & Suite Preference',
      },
    ],
    createdAt: SEED_VERSION_ISO,
    updatedAt: SEED_VERSION_ISO,
  },

  // 4. RESORT: heading -> masonryGallery -> media -> cardsSlider -> googleTestimonials -> cta
  {
    slug: 'resort',
    name: 'Koa Cove Sanctuary',
    industry: 'resort',
    tagline: 'Oceanfront villas, coastal wellness spa & private excursions',
    published: true,
    theme: {
      palette: 'limestone-lagoon',
      displayFont: 'serif',
    },
    seo: {
      title: 'Koa Cove Sanctuary — Oceanfront Villas & Wellness Resort',
      description:
        'Cliffside private pool villas, saltwater hydrotherapy spa, and guided reef expeditions along a secluded Pacific cove.',
      keywords:
        'oceanfront resort, private pool villas, wellness sanctuary, coastal retreat, luxury resort',
      ogTitle: 'Koa Cove Sanctuary — Oceanfront Villas & Wellness Resort',
      ogDescription:
        'Escape to 28 private oceanfront teak pavilions with infinity plunge pools, holistic spa rituals, and coastal dining.',
      canonicalSlug: 'resort',
      noIndex: false,
    },
    blocks: [
      {
        id: 'resort-hero',
        type: 'heading',
        eyebrow: 'Coastal Peninsula · 28 Private Pool Villas',
        title: 'Salt air, cantilevered stone, and unhurried island stillness',
        subtitle:
          'Tucked into a sheltered limestone headland with private ocean access, geothermal hydrotherapy pools, and bespoke sailing charters.',
        ctaLabel: 'Plan Your Retreat',
        ctaTarget: '#resort-cta',
        imageUrl: '/src/assets/images/hero_coastal_resort_1796062344308.jpg',
        imageAlt:
          'Oceanfront cliffside resort infinity pool and open-air teak villa overlooking turquoise bay at sunset',
        alignment: 'split',
      },
      {
        id: 'resort-masonry',
        type: 'masonryGallery',
        title: '01. Headland Villas, Lagoon & Pavilion Architecture',
        subtitle: 'Open-air teak pavilions, coral-stone terraces, and sunset reef dining.',
        items: [
          {
            id: 'rsr-m1',
            url: '/src/assets/images/hero_coastal_resort_1796062344308.jpg',
            alt: 'Cantilevered infinity pool overlooking the sea',
            caption: 'Headland Infinity Pool Pavilion at Sunset',
            tag: 'West Aspect · Villa 04',
            aspect: 'landscape',
          },
          {
            id: 'rsr-m2',
            url: '/src/assets/images/hero_massage_studio_1796076611274.jpg',
            alt: 'Open-air cedar treatment pavilion',
            caption: 'Cliffside Cedar Bodywork Pavilion',
            tag: 'Holistic Spa',
            aspect: 'portrait',
          },
          {
            id: 'rsr-m3',
            url: '/src/assets/images/gallery_culinary_craft_1796062344854.jpg',
            alt: 'Reef-to-table seafood course',
            caption: 'Tidebreak Catch-of-the-Day Tasting',
            tag: 'Coastal Dining',
            aspect: 'square',
          },
          {
            id: 'rsr-m4',
            url: '/src/assets/images/hero_thermal_spa_1796076611860.jpg',
            alt: 'Geothermal mineral plunge pool',
            caption: 'Geothermal Saltwater Plunge Grotto',
            tag: 'Hydrotherapy',
            aspect: 'landscape',
          },
          {
            id: 'rsr-m5',
            url: '/src/assets/images/hero_catering_banquet_1796062344779.jpg',
            alt: 'Private beachside sunset supper setup',
            caption: 'Private Villa Terrace Dining Setup',
            tag: 'Chef On Request',
            aspect: 'portrait',
          },
        ],
      },
      {
        id: 'resort-media',
        type: 'media',
        title: '02. Golden Hour Over Koa Cove',
        description:
          'Preview our cantilevered pools, coastal reef trails, and open-air dining pavilion.',
        mediaType: 'video',
        embedUrl: '',
        posterUrl: '/src/assets/images/hero_coastal_resort_1796062344308.jpg',
        durationLabel: '2 min Aerial Film',
      },
      {
        id: 'resort-excursions',
        type: 'cardsSlider',
        title: '03. Villas & Guided Island Experiences',
        subtitle: 'Tailor your stay with sailing charters, hydrotherapy circuits, and reef swims.',
        cards: [
          {
            id: 'rsr-c1',
            kicker: '1-Bedroom Villa',
            title: 'Headland Plunge Pavilion',
            description: 'Heated basalt plunge pool, outdoor rain shower, and private cove trail.',
            meta: '1,450 sq ft',
            imageUrl: '/src/assets/images/hero_coastal_resort_1796062344308.jpg',
            imageAlt: 'Headland pool pavilion',
            ctaLabel: 'Inquire Dates',
            ctaTarget: '#resort-cta',
          },
          {
            id: 'rsr-c2',
            kicker: 'Marine Reserve',
            title: 'Guided Dawn Reef & Sail',
            description: 'Private catamaran excursion with our resident marine biologist.',
            meta: 'Half Day · Private',
            imageUrl: '/src/assets/images/hero_thermal_spa_1796076611860.jpg',
            imageAlt: 'Calm coastal water',
            ctaLabel: 'Add to Itinerary',
            ctaTarget: '#resort-cta',
          },
          {
            id: 'rsr-c3',
            kicker: 'Wellness Sanctuary',
            title: '3-Day Nervous System Reset',
            description: 'Daily breathwork, warm stone bodywork, and anti-inflammatory coastal menus.',
            meta: 'All-Inclusive Track',
            imageUrl: '/src/assets/images/hero_massage_studio_1796076611274.jpg',
            imageAlt: 'Cedar spa pavilion',
            ctaLabel: 'Explore Retreat',
            ctaTarget: '#resort-cta',
          },
        ],
      },
      {
        id: 'resort-reviews',
        type: 'googleTestimonials',
        title: '04. Resident & Guest Impressions',
        subtitle: 'Verified stays across honeymoon, wellness retreat, and multi-villa buyouts.',
        businessName: 'Koa Cove Sanctuary',
        overallRating: 5.0,
        reviewCount: 194,
        items: [
          {
            id: 'rsr-r1',
            author: 'Elena & Julian Brooks',
            role: '7-Night Villa Guests',
            rating: 5,
            dateLabel: '2 weeks ago',
            quote:
              'Waking up to the sound of the cove below our teak terrace and swimming straight out to the coral reef felt miles away from any crowded resort.',
          },
          {
            id: 'rsr-r2',
            author: 'Kenji Watanabe',
            role: 'Wellness Retreat Guest',
            rating: 5,
            dateLabel: '1 month ago',
            quote:
              'The geothermal cold-plunge grotto and private chef dinners tailored to our training schedule made this the most restorative week we have ever taken.',
          },
          {
            id: 'rsr-r3',
            author: 'Sophia Lindstrom',
            role: 'Family Buyout Organizer',
            rating: 5,
            dateLabel: '2 months ago',
            quote:
              'Our host coordinated boat transfers, snorkeling guides, and sunset dining for twelve effortlessly.',
          },
        ],
      },
      {
        id: 'resort-cta',
        type: 'cta',
        title: 'Inquire for Villa Dates & Custom Retreats',
        description:
          'Our island concierge arranges helicopter or boat transfers, private wellness itineraries, and multi-villa buyouts.',
        buttonLabel: 'Request Retreat Proposal',
        inquiryLabel: 'Travel Month, Nights & Villa Size (1–3 Bedrooms)',
      },
    ],
    createdAt: SEED_VERSION_ISO,
    updatedAt: SEED_VERSION_ISO,
  },

  // 5. CATERING: heading -> text -> cardsSlider -> imageSlider -> googleTestimonials -> cta
  {
    slug: 'catering',
    name: 'Tablecraft Culinary',
    industry: 'catering',
    tagline: 'Bespoke event catering & institutional food services',
    published: true,
    theme: {
      palette: 'ivory-pine',
      displayFont: 'sans',
    },
    seo: {
      title: 'Tablecraft Culinary — Bespoke Catering & Food Services',
      description:
        'Full-service gala catering, executive corporate dining programs, and conservatory banquet service tailored from seasonal regional farms.',
      keywords:
        'catering services, corporate food service, event catering, gala banquet, institutional dining',
      ogTitle: 'Tablecraft Culinary — Catering & Food Services',
      ogDescription:
        'From 20-person boardroom lunches to 600-guest architectural galas and daily workplace culinary programs.',
      canonicalSlug: 'catering',
      noIndex: false,
    },
    blocks: [
      {
        id: 'cat-hero',
        type: 'heading',
        eyebrow: 'Event Catering & Workplace Food Services',
        title: 'Hospitality-grade culinary programs scaled from 20 to 800 guests',
        subtitle:
          'Full-service gala banquets, mobile hearth kitchens, and daily corporate dining operations led by restaurant-trained chefs.',
        ctaLabel: 'Request Event Quote',
        ctaTarget: '#cat-cta',
        imageUrl: '/src/assets/images/hero_catering_banquet_1796062344779.jpg',
        imageAlt:
          'Sunlit glass conservatory catering table laid with linen, brass flatware, and seasonal hors d oeuvres',
        alignment: 'split',
      },
      {
        id: 'cat-services',
        type: 'text',
        heading: '01. Dual Divisions: Private Events & Daily Food Service',
        body: 'Whether orchestrating a multi-course wedding supper in a botanical conservatory or managing daily scratch-cooked breakfast and lunch service for a 500-person campus, our culinary and logistics teams handle menu design, rentals, sommelier staffing, and allergen-safe kitchen execution.',
        highlights: [
          {
            label: 'Event Capacity',
            value: '20–800',
            detail: 'Plated galas, tasting stations & family-style feasts',
          },
          {
            label: 'Corporate Dining',
            value: '5 Days/Wk',
            detail: 'Rotating seasonal workplace food service programs',
          },
          {
            label: 'Sourcing Radius',
            value: '120 Miles',
            detail: 'Direct partnerships with 34 regional orchards & fisheries',
          },
        ],
      },
      {
        id: 'cat-packages',
        type: 'cardsSlider',
        title: '02. Catering & Food Service Programs',
        subtitle: 'Explore plated galas, mobile open-hearth stations, and recurring workplace dining.',
        cards: [
          {
            id: 'ct-c1',
            kicker: 'Galas & Weddings',
            title: 'Full-Service Plated Banquet',
            description: 'Custom stoneware, unbleached linen tablescapes, and synchronized 4-course service.',
            meta: '40–600 Guests',
            imageUrl: '/src/assets/images/hero_catering_banquet_1796062344779.jpg',
            imageAlt: 'Conservatory banquet table',
            ctaLabel: 'Request Gala Menu',
            ctaTarget: '#cat-cta',
          },
          {
            id: 'ct-c2',
            kicker: 'Live Action',
            title: 'Mobile Hearth & Grazing Tables',
            description: 'Wood-fired shellfish, seasonal tartines, and chef-tended carving stations on site.',
            meta: '25–300 Guests',
            imageUrl: '/src/assets/images/hero_restaurant_dining_1796062343815.jpg',
            imageAlt: 'Open hearth cooking station',
            ctaLabel: 'Book Live Kitchen',
            ctaTarget: '#cat-cta',
          },
          {
            id: 'ct-c3',
            kicker: 'Workplace Dining',
            title: 'Daily Campus Food Service',
            description: 'Dedicated on-site culinary team delivering scratch breakfasts, lunches, and espresso bars.',
            meta: 'Mon – Fri · Custom',
            imageUrl: '/src/assets/images/hero_artisan_cafe_1796076613094.jpg',
            imageAlt: 'Workplace cafe and dining program',
            ctaLabel: 'Schedule Tasting',
            ctaTarget: '#cat-cta',
          },
          {
            id: 'ct-c4',
            kicker: 'Executive VIP',
            title: 'Boardroom Tasting Boxes',
            description: 'Compostable ceramic-style presentation platters with full allergen labeling.',
            meta: '12–60 Guests',
            imageUrl: '/src/assets/images/gallery_culinary_craft_1796062344854.jpg',
            imageAlt: 'Plated executive culinary dish',
            ctaLabel: 'Order Drop-Off',
            ctaTarget: '#cat-cta',
          },
        ],
      },
      {
        id: 'cat-slider',
        type: 'imageSlider',
        title: '03. Recent Conservatory & Corporate Productions',
        subtitle: 'Step through real table layouts, plated courses, and staffed beverage stations.',
        slides: [
          {
            id: 'ct-sl1',
            url: '/src/assets/images/hero_catering_banquet_1796062344779.jpg',
            alt: 'Conservatory harvest banquet table',
            caption: 'Botanical Conservatory Autumn Gala — 120 Seated Guests',
            tag: 'Full Service · Plated',
          },
          {
            id: 'ct-sl2',
            url: '/src/assets/images/gallery_culinary_craft_1796062344854.jpg',
            alt: 'Plated scallop starter for VIP dinner',
            caption: 'VIP Tasting Course — Seared Scallop & Charred Citrus',
            tag: 'Executive Menu',
          },
          {
            id: 'ct-sl3',
            url: '/src/assets/images/hero_artisan_cafe_1796076613094.jpg',
            alt: 'Office cafe food service program',
            caption: 'Daily Campus Culinary & Specialty Espresso Operations',
            tag: 'Institutional Food Service',
          },
        ],
      },
      {
        id: 'cat-reviews',
        type: 'googleTestimonials',
        title: '04. Event Planner & Operations Reviews',
        subtitle: 'Feedback from corporate workplace directors and private event hosts.',
        businessName: 'Tablecraft Culinary & Catering',
        overallRating: 4.9,
        reviewCount: 312,
        items: [
          {
            id: 'ct-r1',
            author: 'Rachel Zimmerman',
            role: 'VP Workplace Operations · 420-Person HQ',
            rating: 5,
            dateLabel: '2 weeks ago',
            quote:
              'Switching our daily office lunch program to Tablecraft lifted employee participation from 54% to 89% within two months.',
          },
          {
            id: 'ct-r2',
            author: 'Anthony Morales',
            role: 'Museum Gala Producer',
            rating: 5,
            dateLabel: '1 month ago',
            quote:
              'Serving 280 hot plated entrees inside a historic glass atrium with zero kitchen noise is a rare logistical feat.',
          },
          {
            id: 'ct-r3',
            author: 'Claire & Devon Park',
            role: 'Private Conservatory Wedding',
            rating: 5,
            dateLabel: '2 months ago',
            quote:
              'Every guest asked about the handmade stoneware and seasonal hors d’oeuvres. Clear itemized pricing from day one.',
          },
        ],
      },
      {
        id: 'cat-cta',
        type: 'cta',
        title: 'Request a Custom Menu & Staffing Proposal',
        description:
          'Share your event date, estimated guest count, and service format (plated gala, corporate drop-off, or ongoing campus dining).',
        buttonLabel: 'Get Catering Proposal',
        inquiryLabel: 'Event Date, Guest Count & Service Format',
      },
    ],
    createdAt: SEED_VERSION_ISO,
    updatedAt: SEED_VERSION_ISO,
  },

  // 6. MASSAGE: heading -> cardsSlider -> text -> masonryGallery -> googleTestimonials -> cta
  {
    slug: 'massage',
    name: 'Stillwater Massage Studio',
    industry: 'massage',
    tagline: 'Therapeutic bodywork, myofascial release & cedar recovery suites',
    published: true,
    theme: {
      palette: 'ivory-pine',
      displayFont: 'serif',
    },
    seo: {
      title: 'Stillwater Massage Studio — Therapeutic Bodywork & Recovery',
      description:
        'Licensed clinical massage therapists specializing in deep tissue, myofascial release, prenatal care, and warm basalt stone recovery.',
      keywords:
        'therapeutic massage, deep tissue bodywork, myofascial release, massage studio, recovery therapy',
      ogTitle: 'Stillwater Massage Studio — Therapeutic Bodywork',
      ogDescription:
        'Book 60- or 90-minute restorative bodywork sessions in private cedar-lined treatment suites.',
      canonicalSlug: 'massage',
      noIndex: false,
    },
    blocks: [
      {
        id: 'msg-hero',
        type: 'heading',
        eyebrow: 'Bodywork & Somatic Recovery · 6 Private Cedar Suites',
        title: 'Unhurried therapeutic bodywork rooted in anatomy and stillness',
        subtitle:
          'Every 60- or 90-minute session begins with a postural intake and blends targeted neuromuscular release with quiet cedar-warmed rest.',
        ctaLabel: 'Book a Session',
        ctaTarget: '#msg-cta',
        imageUrl: '/src/assets/images/hero_massage_studio_1796076611274.jpg',
        imageAlt:
          'Serene cedar wood massage suite with linen-draped table, shoji screen, and warm river stones',
        alignment: 'split',
      },
      {
        id: 'msg-modalities',
        type: 'cardsSlider',
        title: '01. Bodywork Modalities & Session Lengths',
        subtitle: 'Swipe through targeted clinical therapies and restorative full-body treatments.',
        cards: [
          {
            id: 'msg-c1',
            kicker: 'Orthopedic Focus',
            title: 'Deep Tissue & Myofascial Release',
            description: 'Slow, sustained fascial decompression targeting chronic neck, shoulder, and hip restriction.',
            meta: '60 / 90 min · $145+',
            imageUrl: '/src/assets/images/hero_massage_studio_1796076611274.jpg',
            imageAlt: 'Cedar treatment table',
            ctaLabel: 'Book Deep Tissue',
            ctaTarget: '#msg-cta',
          },
          {
            id: 'msg-c2',
            kicker: 'Thermal Stone',
            title: 'Heated Basalt & Cedar Oil Ritual',
            description: 'Warm volcanic river stones glide along paraspinal muscles to calm sympathetic tension.',
            meta: '90 min · $195',
            imageUrl: '/src/assets/images/hero_thermal_spa_1796076611860.jpg',
            imageAlt: 'Warm stone thermal prep',
            ctaLabel: 'Book Stone Ritual',
            ctaTarget: '#msg-cta',
          },
          {
            id: 'msg-c3',
            kicker: 'Athletic Recovery',
            title: 'Sports Assisted Stretch & Flush',
            description: 'Pin-and-stretch mobility paired with rhythmic lymphatic drainage after heavy training.',
            meta: '75 min · $170',
            imageUrl: '/src/assets/images/hero_clinic_sanctuary_1796062342916.jpg',
            imageAlt: 'Recovery lounge',
            ctaLabel: 'Book Sports Session',
            ctaTarget: '#msg-cta',
          },
        ],
      },
      {
        id: 'msg-approach',
        type: 'text',
        heading: '02. Precision Manual Therapy Without Rush',
        body: 'Unlike high-volume chains that trim hands-on time, Stillwater reserves a full 20-minute buffer between appointments so your intake, table work, and post-session hydration tea never feel hurried. Therapists tailor pressure, heated river stones, and botanical balms to your recovery goals.',
        highlights: [
          {
            label: 'Session Formats',
            value: '60 / 90 min',
            detail: 'Full hands-on time with zero intake deductions',
          },
          {
            label: 'Practitioners',
            value: '11 Licensed',
            detail: 'Orthopedic, sports & lymphatic drainage specialists',
          },
          {
            label: 'Cedar Suites',
            value: 'Acoustic',
            detail: 'Double-insulated cedar rooms with heated linen tables',
          },
        ],
      },
      {
        id: 'msg-masonry',
        type: 'masonryGallery',
        title: '03. Cedar Suites & Herbal Recovery Spaces',
        subtitle: 'Warm timber interiors, shoji daylight diffusers, and post-treatment tea rooms.',
        items: [
          {
            id: 'msg-m1',
            url: '/src/assets/images/hero_massage_studio_1796076611274.jpg',
            alt: 'Cedar massage suite with shoji screen',
            caption: 'Cedar Suite 02 — Heated Linen Table & River Stones',
            tag: 'Private Suite',
            aspect: 'portrait',
          },
          {
            id: 'msg-m2',
            url: '/src/assets/images/hero_thermal_spa_1796076611860.jpg',
            alt: 'Pre-session thermal soak',
            caption: 'Pre-Session Mineral Soak Option',
            tag: 'Thermal Prep',
            aspect: 'landscape',
          },
          {
            id: 'msg-m3',
            url: '/src/assets/images/hero_clinic_sanctuary_1796062342916.jpg',
            alt: 'Post-session tea lounge',
            caption: 'Quiet Herbal Tea & Hydration Lounge',
            tag: 'Complimentary',
            aspect: 'square',
          },
        ],
      },
      {
        id: 'msg-reviews',
        type: 'googleTestimonials',
        title: '04. Client Reviews on Google',
        subtitle: 'Verified ratings from athletes, desk professionals, and prenatal clients.',
        businessName: 'Stillwater Massage Studio',
        overallRating: 4.9,
        reviewCount: 386,
        items: [
          {
            id: 'msg-r1',
            author: 'Daniel Kowalski',
            role: 'Marathon Runner · Monthly Member',
            rating: 5,
            dateLabel: '5 days ago',
            quote:
              'You get every single minute on the table—90 minutes means 90 minutes of focused myofascial work that completely unlocked my hip flexors.',
          },
          {
            id: 'msg-r2',
            author: 'Soraia Mendes',
            role: 'Architect',
            rating: 5,
            dateLabel: '3 weeks ago',
            quote:
              'The cedar-lined rooms smell incredible and block all street noise. Best deep-tissue shoulder release in the city.',
          },
          {
            id: 'msg-r3',
            author: 'Lauren Cho',
            role: 'Prenatal Client',
            rating: 5,
            dateLabel: '1 month ago',
            quote:
              'Thoughtful bolster positioning and warm basalt stones relieved my third-trimester sciatica right away.',
          },
        ],
      },
      {
        id: 'msg-cta',
        type: 'cta',
        title: 'Reserve Your Bodywork Appointment',
        description:
          'Share your preferred modality, session length, and time window. Same-day openings are confirmed within 30 minutes.',
        buttonLabel: 'Request Session',
        inquiryLabel: 'Modality & Duration (e.g., 90 min Deep Tissue)',
      },
    ],
    createdAt: SEED_VERSION_ISO,
    updatedAt: SEED_VERSION_ISO,
  },

  // 7. SPA: heroSlider -> text -> media -> imageSlider -> googleTestimonials -> cta
  {
    slug: 'spa',
    name: 'Vespera Thermal Spa',
    industry: 'spa',
    tagline: 'Nordic hydrotherapy circuits, basalt pools & botanical facials',
    published: true,
    theme: {
      palette: 'obsidian-amber',
      displayFont: 'serif',
    },
    seo: {
      title: 'Vespera Thermal Spa — Hydrotherapy Pools & Botanical Skin Care',
      description:
        'Contrast thermal baths, cedar dry saunas, cold plunge basins, and clinical botanical facials designed for deep nervous-system restoration.',
      keywords:
        'thermal spa, hydrotherapy bathhouse, sauna cold plunge, botanical facials, day spa',
      ogTitle: 'Vespera Thermal Spa — Hydrotherapy & Skin Sanctuary',
      ogDescription:
        'Experience 3-hour guided hot-cold thermal circuits and bespoke esthetic rituals in honed basalt stone.',
      canonicalSlug: 'spa',
      noIndex: false,
    },
    blocks: [
      {
        id: 'spa-hero-slider',
        type: 'heroSlider',
        slides: [
          {
            id: 'spa-s1',
            eyebrow: 'Thermal Bathhouse · Honed Basalt & Cedar Steam',
            title: 'Water, mineral heat, and cold immersion carved in coastal stone',
            subtitle:
              'Move through a three-hour contrast circuit of 104°F mineral pools, aromatic eucalyptus steam rooms, glacial plunges, and fireside lounges.',
            ctaLabel: 'Book Thermal Pass',
            ctaTarget: '#spa-cta',
            imageUrl: '/src/assets/images/hero_thermal_spa_1796076611860.jpg',
            imageAlt: 'Architectural dark basalt thermal bathhouse pool with skylight beams',
          },
          {
            id: 'spa-s2',
            eyebrow: 'Botanical Esthetics · Private Cedar Suites',
            title: 'Lymphatic sculpting facials paired with mineral steam prep',
            subtitle:
              'Every 75-minute facial includes complimentary access to the thermal pools before your treatment.',
            ctaLabel: 'Reserve Facial + Pass',
            ctaTarget: '#spa-cta',
            imageUrl: '/src/assets/images/hero_massage_studio_1796076611274.jpg',
            imageAlt: 'Private cedar facial and bodywork suite',
          },
          {
            id: 'spa-s3',
            eyebrow: 'Twilight Quiet Hours · 6:00 PM – 10:00 PM',
            title: 'Silent evening hydrotherapy beneath open coastal skylights',
            subtitle:
              'Capped at 18 guests per arrival window for unhurried stillness after work.',
            ctaLabel: 'Book Twilight Entry',
            ctaTarget: '#spa-cta',
            imageUrl: '/src/assets/images/hero_coastal_resort_1796062344308.jpg',
            imageAlt: 'Twilight cooling terrace overlooking water',
          },
        ],
      },
      {
        id: 'spa-circuit',
        type: 'text',
        heading: '01. The Three-Stage Contrast Circuit',
        body: 'Alternating controlled mineral heat with brief cold immersion stimulates vascular elasticity, lowers inflammatory markers, and anchors restorative sleep. Guest capacity is capped per two-hour arrival window so the bathhouse remains whisper-quiet throughout the day.',
        highlights: [
          {
            label: 'Thermal Pools',
            value: '104°F / 50°F',
            detail: 'Saline mineral soak paired with filtered cold plunge',
          },
          {
            label: 'Circuit Pass',
            value: '3 Hours',
            detail: 'Includes robe, Turkish towels & herbal electrolyte bar',
          },
          {
            label: 'Session Cap',
            value: '18 Guests',
            detail: 'Strict quiet-zone capacity per entry window',
          },
        ],
      },
      {
        id: 'spa-media',
        type: 'media',
        title: '02. Architectural Bathhouse Walkthrough',
        description:
          'Preview our skylight mineral pool hall, cedar Finnish sauna, and private facial treatment rooms.',
        mediaType: 'tour',
        embedUrl: '',
        posterUrl: '/src/assets/images/hero_thermal_spa_1796076611860.jpg',
        durationLabel: '2 min Sanctuary Tour',
      },
      {
        id: 'spa-slider',
        type: 'imageSlider',
        title: '03. Pools, Saunas & Quiet Lounges',
        subtitle: 'Explore every temperature zone inside the Vespera bathhouse.',
        slides: [
          {
            id: 'spa-is1',
            url: '/src/assets/images/hero_thermal_spa_1796076611860.jpg',
            alt: 'Main basalt mineral pool beneath skylights',
            caption: '104°F Saline Mineral Hall & Heated Travertine Loungers',
            tag: 'Zone 01 · Heat',
          },
          {
            id: 'spa-is2',
            url: '/src/assets/images/hero_massage_studio_1796076611274.jpg',
            alt: 'Private cedar facial and recovery suite',
            caption: 'Cedar Esthetics Suite — Lymphatic & Botanical Facials',
            tag: 'Zone 02 · Treatments',
          },
          {
            id: 'spa-is3',
            url: '/src/assets/images/hero_coastal_resort_1796062344308.jpg',
            alt: 'Salt breeze cooling deck',
            caption: 'Open-Air Coastal Cooling Terrace & Tea Bar',
            tag: 'Zone 03 · Rest',
          },
        ],
      },
      {
        id: 'spa-reviews',
        type: 'googleTestimonials',
        title: '04. Bathhouse Guest Reviews',
        subtitle: 'Verified Google reviews from thermal pass holders and facial guests.',
        businessName: 'Vespera Thermal Spa',
        overallRating: 4.9,
        reviewCount: 527,
        items: [
          {
            id: 'spa-r1',
            author: 'Natalie Lindholm',
            role: 'Twilight Pass Guest',
            rating: 5,
            dateLabel: '1 week ago',
            quote:
              'Capping the bathhouse at 18 guests makes all the difference—quiet basalt acoustics, immaculate water, and zero overcrowding.',
          },
          {
            id: 'spa-r2',
            author: 'Omar Farooq',
            role: 'Monthly Thermal Member',
            rating: 5,
            dateLabel: '2 weeks ago',
            quote:
              'Three rounds between the cedar sauna and 50-degree plunge resets my sleep every single Sunday evening.',
          },
          {
            id: 'spa-r3',
            author: 'Beatrice Vance',
            role: 'Botanical Facial Guest',
            rating: 5,
            dateLabel: '1 month ago',
            quote:
              'Having thermal pool access before my facial meant my skin and shoulders were completely relaxed before the esthetician even started.',
          },
        ],
      },
      {
        id: 'spa-cta',
        type: 'cta',
        title: 'Reserve a Thermal Circuit or Facial Ritual',
        description:
          'Select your preferred morning, afternoon, or twilight entry window. Private group buyouts are available on Mondays.',
        buttonLabel: 'Request Spa Booking',
        inquiryLabel: 'Pass Type & Arrival Window (e.g., 2 Twilight Passes)',
      },
    ],
    createdAt: SEED_VERSION_ISO,
    updatedAt: SEED_VERSION_ISO,
  },

  // 8. CAFE: heading -> cardsSlider -> masonryGallery -> text -> cta
  {
    slug: 'cafe',
    name: 'Loom & Roastery',
    industry: 'cafe',
    tagline: 'Single-origin pour-overs, small-batch roasting & sourdough bakery',
    published: true,
    theme: {
      palette: 'stone-cobalt',
      displayFont: 'sans',
    },
    seo: {
      title: 'Loom & Roastery — Specialty Coffee Cafe & Sourdough Bakery',
      description:
        'Small-batch light-roast coffee, precision pour-over bar, laminated pastries, and seasonal tartines served daily in a sunlit warehouse cafe.',
      keywords:
        'specialty cafe, coffee roastery, pour-over coffee, sourdough bakery, wholesale coffee beans',
      ogTitle: 'Loom & Roastery — Specialty Coffee & Bakery',
      ogDescription:
        'Visit our sunlit roastery cafe for single-origin espresso, warm country loaves, and wholesale bean subscriptions.',
      canonicalSlug: 'cafe',
      noIndex: false,
    },
    blocks: [
      {
        id: 'cafe-hero',
        type: 'heading',
        eyebrow: 'Neighborhood Roastery & Bakery · Open 6:30 AM Daily',
        title: 'Precision small-batch coffee roasted alongside a stone-hearth bakery',
        subtitle:
          'Washed Ethiopian and Colombian micro-lots roasted every Tuesday, paired with naturally leavened sourdough pastries and morning tartines.',
        ctaLabel: 'Order & Wholesale Inquiry',
        ctaTarget: '#cafe-cta',
        imageUrl: '/src/assets/images/hero_artisan_cafe_1796076613094.jpg',
        imageAlt:
          'Sunlit industrial brick cafe with walnut espresso bar, brass pour-over station, and coffee roaster',
        alignment: 'split',
      },
      {
        id: 'cafe-menu-slider',
        type: 'cardsSlider',
        title: '01. Seasonal Micro-Lots & Bakery Menu',
        subtitle: 'Scroll through this week’s single-origin roasts, pastries, and office catering boxes.',
        cards: [
          {
            id: 'cf-c1',
            kicker: 'Washed Ethiopia',
            title: 'Worka Sakaro · V60 Pour-Over',
            description: 'Bergamot, white peach, and jasmine blossom brewed to order on remineralized water.',
            meta: '250g Bag · $22',
            imageUrl: '/src/assets/images/hero_artisan_cafe_1796076613094.jpg',
            imageAlt: 'Brass pour-over station',
            ctaLabel: 'Request Wholesale',
            ctaTarget: '#cafe-cta',
          },
          {
            id: 'cf-c2',
            kicker: 'Sourdough Viennoiserie',
            title: 'Heritage Rye Croissant Box',
            description: 'Twelve 72-hour naturally leavened croissants and cardamom buns baked at dawn.',
            meta: 'Box of 12 · $58',
            imageUrl: '/src/assets/images/hero_catering_banquet_1796062344779.jpg',
            imageAlt: 'Morning bakery spread',
            ctaLabel: 'Order Pastry Box',
            ctaTarget: '#cafe-cta',
          },
          {
            id: 'cf-c3',
            kicker: 'Weekend Kitchen',
            title: 'Smoked Trout & Citrus Tartine',
            description: 'Thick-cut hearth country loaf with whipped ricotta, dill, and charred citrus.',
            meta: 'Served till 2 PM',
            imageUrl: '/src/assets/images/gallery_culinary_craft_1796062344854.jpg',
            imageAlt: 'Plated cafe brunch dish',
            ctaLabel: 'Book Group Brunch',
            ctaTarget: '#cafe-cta',
          },
        ],
      },
      {
        id: 'cafe-masonry',
        type: 'masonryGallery',
        title: '02. Roastery Floor, Espresso Bar & Kitchen',
        subtitle: 'Morning sunlight, communal oak tables, and seasonal brunch plates prepared to order.',
        items: [
          {
            id: 'cf-m1',
            url: '/src/assets/images/hero_artisan_cafe_1796076613094.jpg',
            alt: 'Walnut espresso bar and brass pour-over station',
            caption: 'Main Espresso & Manual Pour-Over Bar',
            tag: 'Open 6:30 AM',
            aspect: 'landscape',
          },
          {
            id: 'cf-m2',
            url: '/src/assets/images/gallery_culinary_craft_1796062344854.jpg',
            alt: 'Weekend savory brunch special',
            caption: 'Weekend Savory Kitchen Specials',
            tag: 'Sat & Sun Brunch',
            aspect: 'portrait',
          },
          {
            id: 'cf-m3',
            url: '/src/assets/images/hero_catering_banquet_1796062344779.jpg',
            alt: 'Office morning catering spread',
            caption: 'Studio Breakfast & Coffee Cart Service',
            tag: '12–80 Guests',
            aspect: 'square',
          },
        ],
      },
      {
        id: 'cafe-craft',
        type: 'text',
        heading: '03. Roasted on Site, Brewed to Order',
        body: 'Our 15-kilo cast-iron drum roaster sits behind glass right beside the pour-over bar. Every espresso shot is pulled on soft remineralized water, while our bakers shape heritage rye croissants, brown-butter kouign-amann, and open-faced avocado and smoked trout tartines starting at 4:00 AM.',
        highlights: [
          {
            label: 'Roast Schedule',
            value: 'Tue & Fri',
            detail: 'Whole beans bagged warm for retail & subscriptions',
          },
          {
            label: 'Single Origins',
            value: '6 Lots',
            detail: 'Rotating seasonal harvests on drip & V60 pour-over',
          },
          {
            label: 'Morning Pastries',
            value: '72-Hr Ferment',
            detail: 'Stone-milled regional wheat & cultured pasture butter',
          },
        ],
      },
      {
        id: 'cafe-cta',
        type: 'cta',
        title: 'Wholesale Coffee, Office Carts & Group Pastry Orders',
        description:
          'Partner with Loom & Roastery for office espresso programs, weekly whole-bean deliveries, or morning bakery platters.',
        buttonLabel: 'Send Cafe Inquiry',
        inquiryLabel: 'Order Type (e.g., Office Coffee Program or 30-Person Brunch)',
      },
    ],
    createdAt: SEED_VERSION_ISO,
    updatedAt: SEED_VERSION_ISO,
  },

  // 9. SALON: heroSlider -> text -> cardsSlider -> googleTestimonials -> image -> cta
  {
    slug: 'salon',
    name: 'Leaf & Stone Salon',
    industry: 'salon',
    tagline: 'Architectural hair design, scalp apothecary & holistic esthetics',
    published: true,
    theme: {
      palette: 'limestone-lagoon',
      displayFont: 'serif',
    },
    seo: {
      title: 'Leaf & Stone Salon — Botanical Hair Design & Scalp Therapy',
      description:
        'Ammonia-free botanical color, architectural precision cutting, and Japanese head-spa scalp rituals in a sunlit studio.',
      keywords:
        'botanical hair salon, scalp therapy, ammonia-free hair color, precision haircut, holistic salon',
      ogTitle: 'Leaf & Stone Salon — Botanical Hair & Scalp Studio',
      ogDescription:
        'Book individualized hair design, lived-in botanical color, and restorative scalp treatments.',
      canonicalSlug: 'salon',
      noIndex: false,
    },
    blocks: [
      {
        id: 'sal-hero-slider',
        type: 'heroSlider',
        slides: [
          {
            id: 'sl-s1',
            eyebrow: 'Botanical Hair Studio · Natural Daylight Color Calibration',
            title: 'Low-tox botanical color and precision cuts shaped in true daylight',
            subtitle:
              'North-facing industrial windows ensure your color is mixed and evaluated under honest natural light, paired with gentle herbal scalp rituals.',
            ctaLabel: 'Book Studio Visit',
            ctaTarget: '#sal-cta',
            imageUrl: '/src/assets/images/hero_botanical_salon_1796076613757.jpg',
            imageAlt: 'Daylight botanical hair salon with arched plaster mirrors and oak stations',
          },
          {
            id: 'sl-s2',
            eyebrow: 'Japanese Head-Spa · Private Scalp Suite',
            title: 'Micro-mist scalp hydration and rosemary lymphatic massage',
            subtitle:
              'Step into our quiet cedar treatment suite for a 45-minute restorative scalp detox and botanical oil steam.',
            ctaLabel: 'Reserve Head-Spa',
            ctaTarget: '#sal-cta',
            imageUrl: '/src/assets/images/hero_massage_studio_1796076611274.jpg',
            imageAlt: 'Quiet head-spa and scalp therapy suite',
          },
        ],
      },
      {
        id: 'sal-craft',
        type: 'text',
        heading: '01. Scalp-First Care & Architectural Cuts',
        body: 'Every appointment starts with a microscopic scalp check and custom botanical oil infusion before moving to dry-cut shaping or ammonia-free glossing. We work one-on-one without double-booking so your stylist stays dedicated from consultation to finish.',
        highlights: [
          {
            label: 'Booking Model',
            value: '1-on-1',
            detail: 'Zero double-booking or rushed assistant handoffs',
          },
          {
            label: 'Color Formula',
            value: '100% Free',
            detail: 'Zero ammonia, PPD, or harsh synthetic fragrances',
          },
          {
            label: 'Scalp Rituals',
            value: '45 min',
            detail: 'Micro-mist hydration & rosemary lymphatic massage',
          },
        ],
      },
      {
        id: 'sal-services',
        type: 'cardsSlider',
        title: '02. Signature Cuts, Botanical Color & Head-Spa',
        subtitle: 'Browse one-on-one studio services tailored to texture and scalp health.',
        cards: [
          {
            id: 'sl-c1',
            kicker: 'Precision Design',
            title: 'Architectural Cut & Scalp Steam',
            description: 'Custom dry-and-wet shaping designed to grow out seamlessly for 10+ weeks.',
            meta: '75 min · $135',
            imageUrl: '/src/assets/images/hero_botanical_salon_1796076613757.jpg',
            imageAlt: 'Styling station mirrors',
            ctaLabel: 'Book Haircut',
            ctaTarget: '#sal-cta',
          },
          {
            id: 'sl-c2',
            kicker: 'Botanical Gloss',
            title: 'Lived-In Dimensional Color',
            description: 'Clay-painted highlights and ammonia-free plant gloss calibrated under daylight.',
            meta: '150 min · $265',
            imageUrl: '/src/assets/images/hero_clinic_sanctuary_1796062342916.jpg',
            imageAlt: 'Apothecary color bar',
            ctaLabel: 'Book Color',
            ctaTarget: '#sal-cta',
          },
          {
            id: 'sl-c3',
            kicker: 'Head-Spa Suite',
            title: '45-Min Japanese Scalp Ritual',
            description: 'Microscope check, herbal exfoliation, micro-mist waterfall, and neck release.',
            meta: '45 min · $120',
            imageUrl: '/src/assets/images/hero_massage_studio_1796076611274.jpg',
            imageAlt: 'Head-spa suite',
            ctaLabel: 'Book Head-Spa',
            ctaTarget: '#sal-cta',
          },
        ],
      },
      {
        id: 'sal-reviews',
        type: 'googleTestimonials',
        title: '03. Client Reviews on Google',
        subtitle: 'Verified feedback from long-term haircut, color, and head-spa clients.',
        businessName: 'Leaf & Stone Botanical Salon',
        overallRating: 5.0,
        reviewCount: 289,
        items: [
          {
            id: 'sl-r1',
            author: 'Hannah Lindstrom',
            role: 'Cut & Gloss Client · 2 Years',
            rating: 5,
            dateLabel: '4 days ago',
            quote:
              'My dry cut still holds its exact silhouette at week ten, and the ammonia-free gloss leaves zero harsh chemical scent.',
          },
          {
            id: 'sl-r2',
            author: 'Maya Krishnan',
            role: 'Head-Spa Guest',
            rating: 5,
            dateLabel: '2 weeks ago',
            quote:
              'The 45-minute micro-mist scalp ritual in the private cedar room felt like a mini vacation—my scalp stayed balanced all winter.',
          },
          {
            id: 'sl-r3',
            author: 'Devon Sato',
            role: 'Curly Texture Client',
            rating: 5,
            dateLabel: '1 month ago',
            quote:
              'One-on-one attention without being passed between three assistants is worth everything.',
          },
        ],
      },
      {
        id: 'sal-spotlight',
        type: 'image',
        url: '/src/assets/images/hero_botanical_salon_1796076613757.jpg',
        alt: 'Arched lime-plaster styling bays at Leaf & Stone Salon',
        caption: 'North-facing daylight styling bays and refillable glass botanical apothecary.',
        aspect: '21:9',
      },
      {
        id: 'sal-cta',
        type: 'cta',
        title: 'Request a Cut, Color, or Head-Spa Appointment',
        description:
          'Let us know your hair goals and preferred days of the week. New color guests receive a complimentary 15-minute tone consultation.',
        buttonLabel: 'Request Appointment',
        inquiryLabel: 'Service Requested (e.g., Cut & Botanical Gloss)',
      },
    ],
    createdAt: SEED_VERSION_ISO,
    updatedAt: SEED_VERSION_ISO,
  },
];

export function createIndustryTemplatePage(params: {
  name: string;
  slug: string;
  industry: IndustryType;
  seoTitle?: string;
  seoDescription?: string;
}): PageDocument {
  const paletteMap: Record<IndustryType, PaletteId> = {
    clinic: 'alabaster-teal',
    restaurant: 'obsidian-amber',
    hotels: 'stone-cobalt',
    resort: 'limestone-lagoon',
    catering: 'ivory-pine',
    massage: 'ivory-pine',
    spa: 'obsidian-amber',
    cafe: 'stone-cobalt',
    salon: 'limestone-lagoon',
    custom: 'stone-cobalt',
  };

  const assetMap: Record<IndustryType, string> = {
    clinic: STUDIO_ASSETS[0].url,
    restaurant: STUDIO_ASSETS[1].url,
    hotels: STUDIO_ASSETS[2].url,
    resort: STUDIO_ASSETS[3].url,
    catering: STUDIO_ASSETS[4].url,
    massage: STUDIO_ASSETS[6].url,
    spa: STUDIO_ASSETS[7].url,
    cafe: STUDIO_ASSETS[8].url,
    salon: STUDIO_ASSETS[9].url,
    custom: STUDIO_ASSETS[2].url,
  };

  const now = new Date().toISOString();
  const safeName = params.name.trim();
  const safeSlug = params.slug.trim();
  const displayFont =
    params.industry === 'restaurant' ||
    params.industry === 'resort' ||
    params.industry === 'massage' ||
    params.industry === 'spa' ||
    params.industry === 'salon'
      ? 'serif'
      : 'sans';

  return {
    slug: safeSlug,
    name: safeName,
    industry: params.industry,
    tagline: `Tailored ${params.industry} showcase & inquiry experience`,
    published: true,
    theme: {
      palette: paletteMap[params.industry],
      displayFont,
    },
    seo: {
      title: params.seoTitle?.trim() || `${safeName} — Official Showcase`,
      description:
        params.seoDescription?.trim() ||
        `Explore services, gallery photography, and booking inquiries for ${safeName}.`,
      keywords: `${safeName.toLowerCase()}, ${params.industry}, bookings, services`,
      ogTitle: params.seoTitle?.trim() || safeName,
      ogDescription:
        params.seoDescription?.trim() ||
        `Discover ${safeName} and request availability directly online.`,
      canonicalSlug: safeSlug,
      noIndex: false,
    },
    blocks: [
      {
        id: `${safeSlug}-hero`,
        type: 'heading',
        eyebrow: `${params.industry.charAt(0).toUpperCase() + params.industry.slice(1)} · Featured Experience`,
        title: `${safeName} — Crafted for clarity, warmth, and effortless booking`,
        subtitle:
          'Edit this heading, upload custom photography, or add modern sliders, masonry galleries, and Google reviews anytime from the Admin Studio.',
        ctaLabel: 'Get in Touch',
        ctaTarget: `#${safeSlug}-cta`,
        imageUrl: assetMap[params.industry],
        imageAlt: `${safeName} featured space`,
        alignment: 'split',
      },
      {
        id: `${safeSlug}-cards`,
        type: 'cardsSlider',
        title: '01. Featured Packages & Highlights',
        subtitle: 'Scroll horizontally to inspect key offerings.',
        cards: [
          {
            id: `${safeSlug}-c1`,
            kicker: 'Signature',
            title: `${safeName} Essential Experience`,
            description: 'Tailored session or booking with dedicated specialist support.',
            meta: 'Popular',
            imageUrl: assetMap[params.industry],
            imageAlt: `${safeName} highlight`,
            ctaLabel: 'Inquire Now',
            ctaTarget: `#${safeSlug}-cta`,
          },
          {
            id: `${safeSlug}-c2`,
            kicker: 'Private',
            title: 'Extended & Group Bookings',
            description: 'Flexible scheduling and curated options for private groups.',
            meta: 'Custom',
            imageUrl: STUDIO_ASSETS[5].url,
            imageAlt: 'Curated detail',
            ctaLabel: 'Request Quote',
            ctaTarget: `#${safeSlug}-cta`,
          },
        ],
      },
      {
        id: `${safeSlug}-cta`,
        type: 'cta',
        title: `Connect with ${safeName}`,
        description:
          'Send an inquiry or reservation request and our team will follow up with availability and tailored options.',
        buttonLabel: 'Submit Inquiry',
        inquiryLabel: 'Preferred Date, Group Size, or Service Details',
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}
