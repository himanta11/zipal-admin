export type HomepageSectionKey =
  | 'announcement'
  | 'stories'
  | 'hero'
  | 'deals'
  | 'category_cards'
  | 'budget'
  | 'collections'
  | 'new_arrivals'
  | 'showcase';

export interface StoryItemConfig {
  id: string;
  name: string;
  href: string;
  imageUrl: string;
  isOffer?: boolean;
  badge?: string;
}

export interface HeroSlideConfig {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  linkUrl: string;
  badge?: string;
}

export interface CategoryCardConfig {
  title: string;
  subtitle: string;
  href: string;
  imageUrl: string;
}

export interface BudgetStoreConfig {
  title: string;
  subtitle: string;
  tag: string;
  link: string;
  imageUrl: string;
  badgeColor: string;
}

export interface HomepageThemeConfig {
  order: HomepageSectionKey[];
  visibility: Record<HomepageSectionKey, boolean>;
  announcement: {
    text: string;
    link: string;
    bgColor: string;
  };
  stories: {
    items: StoryItemConfig[];
  };
  hero: {
    autoplayMs: number;
    slides: HeroSlideConfig[];
  };
  deals: {
    title: string;
    subtitle: string;
    badgeText: string;
  };
  category_cards: {
    eyebrow: string;
    title: string;
    ctaText: string;
    ctaLink: string;
    cards: CategoryCardConfig[];
  };
  budget: {
    eyebrow: string;
    title: string;
    ctaText: string;
    ctaLink: string;
    stores: BudgetStoreConfig[];
  };
  collections: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
  new_arrivals: {
    tagline: string;
    title: string;
    viewAllText: string;
    viewAllLink: string;
  };
  showcase: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
}

export const HOMEPAGE_SECTION_META: Record<
  HomepageSectionKey,
  { label: string; description: string; pinned?: boolean }
> = {
  announcement: {
    label: 'Announcement Bar',
    description: 'Top promotional strip above navigation',
    pinned: true,
  },
  stories: {
    label: 'Quick Category Strip',
    description: '6 circular quick-shop story pills',
  },
  hero: {
    label: 'Hero Banner Slideshow',
    description: 'Main promotional banner carousel',
  },
  deals: {
    label: 'Deals of the Day',
    description: 'Countdown timer and discounted craft rail',
  },
  category_cards: {
    label: 'Shop by Category',
    description: '4 featured portrait category cards',
  },
  budget: {
    label: 'Shop by Budget',
    description: 'Curated price tier hubs',
  },
  collections: {
    label: 'Featured Collections',
    description: 'Curated heritage themes showcase',
  },
  new_arrivals: {
    label: 'Trending New Arrivals',
    description: 'Horizontal rail of latest products',
  },
  showcase: {
    label: "Curator's Showcase",
    description: '3 museum-grade highlighted pieces',
  },
};

export const DEFAULT_SECTION_ORDER: HomepageSectionKey[] = [
  'announcement',
  'stories',
  'hero',
  'deals',
  'category_cards',
  'budget',
  'collections',
  'new_arrivals',
  'showcase',
];

export const DEFAULT_HOMEPAGE_THEME: HomepageThemeConfig = {
  order: [...DEFAULT_SECTION_ORDER],
  visibility: {
    announcement: true,
    stories: true,
    hero: true,
    deals: true,
    category_cards: true,
    budget: true,
    collections: true,
    new_arrivals: true,
    showcase: true,
  },
  announcement: {
    text: 'Discover the Finest of Assam & Northeast India — Complimentary insured shipping on orders over ₹1,999',
    link: '/shop',
    bgColor: '#10382D',
  },
  stories: {
    items: [
      {
        id: 'hot-deals',
        name: 'Hot Deals',
        href: '/shop?sort=bestsellers',
        imageUrl: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=200&q=80',
        isOffer: true,
        badge: 'HOT',
      },
      {
        id: 'bell-metals',
        name: 'Bell Metals',
        href: '/shop?category=bell-metal',
        imageUrl: 'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=200&q=80',
        isOffer: false,
      },
      {
        id: 'clothing',
        name: 'Clothing',
        href: '/shop?category=handloom-textiles',
        imageUrl: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=200&q=80',
        isOffer: false,
      },
      {
        id: 'earings',
        name: 'Earings',
        href: '/shop?category=lifestyle-accessories',
        imageUrl: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=200&q=80',
        isOffer: false,
      },
      {
        id: 'pickles',
        name: 'Pickles',
        href: '/shop?category=food-pickles',
        imageUrl: '/banners/banner-pickles.jpg',
        isOffer: false,
      },
      {
        id: 'home-decor',
        name: 'Home Decor',
        href: '/shop?category=wooden-crafts',
        imageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=200&q=80',
        isOffer: false,
      },
    ],
  },
  hero: {
    autoplayMs: 3000,
    slides: [
      {
        id: 'banner-magh-bihu',
        title: 'Zipal Magh Bihu Special — Traditional Assamese Delicacies',
        subtitle: 'Traditional Assamese Delicacies — Shop Bihu Collection.',
        imageUrl: '/banners/banner-magh-bihu.jpg',
        linkUrl: '/shop',
        badge: 'Magh Bihu Special',
      },
    ],
  },
  deals: {
    title: 'Deals of the Day',
    subtitle: 'Authentic handcrafted masterworks with limited-time GI craft savings.',
    badgeText: 'Special Craft Offer',
  },
  category_cards: {
    eyebrow: 'Curated Craft Traditions',
    title: 'Shop by Category',
    ctaText: 'Explore All',
    ctaLink: '/shop',
    cards: [
      {
        title: 'Mekhela Sador',
        subtitle: 'Handwoven Paat, Eri & Silk',
        href: '/shop?category=mekhela-sador-gamosa',
        imageUrl: '/heritage/mekhela-sador-crimson.jpg',
      },
      {
        title: 'Jewellery',
        subtitle: 'Jonbiri, Gamkharu & Lokaparo',
        href: '/shop?category=lifestyle-accessories',
        imageUrl: 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=800&q=80',
      },
      {
        title: 'Craft Items',
        subtitle: 'Bell Metal, Bamboo & Woodwork',
        href: '/shop?category=bell-metal',
        imageUrl: 'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=800&q=80',
      },
      {
        title: 'Food Items',
        subtitle: 'Magh Bihu Specials',
        href: '/shop?category=food-pickles',
        imageUrl: '/heritage/food-magh-bihu.jpg',
      },
    ],
  },
  budget: {
    eyebrow: 'Curated Price Hubs',
    title: 'Shop by Budget',
    ctaText: 'All Stores',
    ctaLink: '/shop',
    stores: [
      {
        title: 'Under ₹999',
        subtitle: 'Orthodox Teas & GI Spices',
        tag: 'Everyday Luxury',
        link: '/shop?max_price=999',
        imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80',
        badgeColor: 'bg-[#174C3C]',
      },
      {
        title: 'Under ₹1,999',
        subtitle: 'Bamboo Decor & Majuli Masks',
        tag: 'Bestselling Accents',
        link: '/shop?max_price=1999',
        imageUrl: 'https://images.unsplash.com/photo-1594040226829-7f251ab46d80?auto=format&fit=crop&w=600&q=80',
        badgeColor: 'bg-[#C47750]',
      },
      {
        title: 'Under ₹4,999',
        subtitle: 'Sarthebari Bell Metal & Stoles',
        tag: 'Heritage Masterpieces',
        link: '/shop?max_price=4999',
        imageUrl: 'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=600&q=80',
        badgeColor: 'bg-[#10382D]',
      },
      {
        title: 'Handloom & Stoles',
        subtitle: 'Artisanal Eri Silk & Handwoven Textiles',
        tag: 'Heritage Weaves',
        link: '/shop?category=handloom-textiles',
        imageUrl: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=600&q=80',
        badgeColor: 'bg-emerald-900',
      },
    ],
  },
  collections: {
    eyebrow: 'Curated Themes & Provenance',
    title: 'Featured Collections',
    subtitle:
      'Hand-picked selections highlighting specific cultural crafts, regional textiles, and authentic pantry treasures.',
  },
  new_arrivals: {
    tagline: 'Fresh from Looms & Hills',
    title: 'Trending New Arrivals',
    viewAllText: 'Explore All New',
    viewAllLink: '/shop?sort=newest',
  },
  showcase: {
    eyebrow: 'Heritage Highlights',
    title: "Curator's Showcase",
    subtitle:
      'Museum-grade masterpieces certified for their authentic craftsmanship and cultural legacy.',
  },
};

export interface RawHomepageSectionRow {
  section_key: string;
  content?: Record<string, any> | null;
  is_visible?: boolean;
  display_order?: number;
}

/**
 * Merges database `homepage_sections` rows safely onto `DEFAULT_HOMEPAGE_THEME`.
 */
export function buildHomepageThemeConfig(rows: RawHomepageSectionRow[] = []): HomepageThemeConfig {
  const byKey = new Map<string, RawHomepageSectionRow>();
  rows.forEach((row) => {
    if (row?.section_key) {
      byKey.set(row.section_key, row);
    }
  });

  const themeLayout = byKey.get('theme_layout')?.content;
  const rawOrder = Array.isArray(themeLayout?.order) ? themeLayout.order : DEFAULT_SECTION_ORDER;
  const validKeys = new Set<HomepageSectionKey>(DEFAULT_SECTION_ORDER);
  const cleanOrder: HomepageSectionKey[] = [];

  rawOrder.forEach((k: unknown) => {
    if (typeof k === 'string' && validKeys.has(k as HomepageSectionKey) && !cleanOrder.includes(k as HomepageSectionKey)) {
      cleanOrder.push(k as HomepageSectionKey);
    }
  });
  DEFAULT_SECTION_ORDER.forEach((k) => {
    if (!cleanOrder.includes(k)) cleanOrder.push(k);
  });

  const visibility: Record<HomepageSectionKey, boolean> = { ...DEFAULT_HOMEPAGE_THEME.visibility };
  DEFAULT_SECTION_ORDER.forEach((k) => {
    if (themeLayout?.visibility && typeof themeLayout.visibility[k] === 'boolean') {
      visibility[k] = themeLayout.visibility[k];
    } else {
      const row = byKey.get(k);
      if (row && typeof row.is_visible === 'boolean') {
        visibility[k] = row.is_visible;
      }
      if (k === 'announcement' && row?.content && typeof row.content.is_visible === 'boolean') {
        visibility[k] = row.content.is_visible;
      }
    }
  });

  const get = (key: HomepageSectionKey) => (byKey.get(key)?.content || {}) as Record<string, any>;

  const ann = get('announcement');
  const stories = get('stories');
  const hero = get('hero');
  const deals = get('deals');
  const categoryCards = get('category_cards');
  const budget = get('budget');
  const collections = get('collections');
  const newArrivals = get('new_arrivals');
  const showcase = get('showcase');

  return {
    order: cleanOrder,
    visibility,
    announcement: {
      text: ann.text || DEFAULT_HOMEPAGE_THEME.announcement.text,
      link: ann.link ?? DEFAULT_HOMEPAGE_THEME.announcement.link,
      bgColor: ann.bgColor || DEFAULT_HOMEPAGE_THEME.announcement.bgColor,
    },
    stories: {
      items:
        Array.isArray(stories.items) && stories.items.length > 0
          ? stories.items
          : DEFAULT_HOMEPAGE_THEME.stories.items,
    },
    hero: {
      autoplayMs: typeof hero.autoplayMs === 'number' && hero.autoplayMs >= 1500 ? hero.autoplayMs : 3000,
      slides:
        Array.isArray(hero.slides) && hero.slides.length > 0
          ? hero.slides
          : DEFAULT_HOMEPAGE_THEME.hero.slides,
    },
    deals: {
      title: deals.title || DEFAULT_HOMEPAGE_THEME.deals.title,
      subtitle: deals.subtitle || DEFAULT_HOMEPAGE_THEME.deals.subtitle,
      badgeText: deals.badgeText || DEFAULT_HOMEPAGE_THEME.deals.badgeText,
    },
    category_cards: {
      eyebrow: categoryCards.eyebrow || DEFAULT_HOMEPAGE_THEME.category_cards.eyebrow,
      title: categoryCards.title || DEFAULT_HOMEPAGE_THEME.category_cards.title,
      ctaText: categoryCards.ctaText || DEFAULT_HOMEPAGE_THEME.category_cards.ctaText,
      ctaLink: categoryCards.ctaLink || DEFAULT_HOMEPAGE_THEME.category_cards.ctaLink,
      cards:
        Array.isArray(categoryCards.cards) && categoryCards.cards.length > 0
          ? categoryCards.cards
          : DEFAULT_HOMEPAGE_THEME.category_cards.cards,
    },
    budget: {
      eyebrow: budget.eyebrow || DEFAULT_HOMEPAGE_THEME.budget.eyebrow,
      title: budget.title || DEFAULT_HOMEPAGE_THEME.budget.title,
      ctaText: budget.ctaText || DEFAULT_HOMEPAGE_THEME.budget.ctaText,
      ctaLink: budget.ctaLink || DEFAULT_HOMEPAGE_THEME.budget.ctaLink,
      stores:
        Array.isArray(budget.stores) && budget.stores.length > 0
          ? budget.stores
          : DEFAULT_HOMEPAGE_THEME.budget.stores,
    },
    collections: {
      eyebrow: collections.eyebrow || DEFAULT_HOMEPAGE_THEME.collections.eyebrow,
      title: collections.title || DEFAULT_HOMEPAGE_THEME.collections.title,
      subtitle: collections.subtitle || DEFAULT_HOMEPAGE_THEME.collections.subtitle,
    },
    new_arrivals: {
      tagline: newArrivals.tagline || DEFAULT_HOMEPAGE_THEME.new_arrivals.tagline,
      title: newArrivals.title || DEFAULT_HOMEPAGE_THEME.new_arrivals.title,
      viewAllText: newArrivals.viewAllText || DEFAULT_HOMEPAGE_THEME.new_arrivals.viewAllText,
      viewAllLink: newArrivals.viewAllLink || DEFAULT_HOMEPAGE_THEME.new_arrivals.viewAllLink,
    },
    showcase: {
      eyebrow: showcase.eyebrow || DEFAULT_HOMEPAGE_THEME.showcase.eyebrow,
      title: showcase.title || DEFAULT_HOMEPAGE_THEME.showcase.title,
      subtitle: showcase.subtitle || DEFAULT_HOMEPAGE_THEME.showcase.subtitle,
    },
  };
}
