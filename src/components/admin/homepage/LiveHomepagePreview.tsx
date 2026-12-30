'use client';

import React, { useState } from 'react';
import { Flame, Search, ShoppingBag, User, Heart, Zap, ArrowRight, EyeOff } from 'lucide-react';
import {
  HomepageSectionKey,
  HomepageThemeConfig,
  HOMEPAGE_SECTION_META,
} from '@/lib/homepage-theme';

interface LiveHomepagePreviewProps {
  theme: HomepageThemeConfig;
  selectedSection: HomepageSectionKey;
  onSelectSection: (key: HomepageSectionKey) => void;
  viewport: 'desktop' | 'tablet' | 'mobile';
}

export function LiveHomepagePreview({
  theme,
  selectedSection,
  onSelectSection,
  viewport,
}: LiveHomepagePreviewProps) {
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const activeSlideIndex =
    heroSlideIdx >= theme.hero.slides.length ? 0 : heroSlideIdx;

  const frameWidth =
    viewport === 'mobile'
      ? 'max-w-[390px]'
      : viewport === 'tablet'
      ? 'max-w-[768px]'
      : 'max-w-full';

  const isCompact = viewport === 'mobile';

  const wrapSection = (key: HomepageSectionKey, content: React.ReactNode) => {
    const isVisible = theme.visibility[key];
    const isSelected = selectedSection === key;
    const label = HOMEPAGE_SECTION_META[key].label;

    return (
      <div
        key={key}
        role="button"
        tabIndex={0}
        onClick={() => onSelectSection(key)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectSection(key);
          }
        }}
        className={`relative group cursor-pointer transition-all outline-hidden ${
          isSelected
            ? 'ring-2 ring-[#174C3C] ring-inset z-10'
            : 'hover:ring-2 hover:ring-[#174C3C]/50 hover:ring-inset'
        } ${!isVisible ? 'opacity-45 grayscale' : ''}`}
      >
        <div
          className={`absolute top-2 left-2 z-20 inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-semibold shadow-sm pointer-events-none transition-opacity ${
            isSelected
              ? 'bg-[#174C3C] text-white opacity-100'
              : 'bg-[#0F172A]/85 text-white opacity-0 group-hover:opacity-100'
          }`}
        >
          <span>{label}</span>
          {!isVisible && (
            <span className="inline-flex items-center gap-0.5 text-amber-300">
              <EyeOff className="w-2.5 h-2.5" /> Hidden
            </span>
          )}
        </div>
        {content}
      </div>
    );
  };

  const renderSectionContent = (key: HomepageSectionKey) => {
    switch (key) {
      case 'announcement':
        return (
          <div
            style={{ backgroundColor: theme.announcement.bgColor || '#10382D' }}
            className="text-[#FAF8F3] text-[11px] font-medium py-2 px-4 text-center border-b border-white/10"
          >
            <span>{theme.announcement.text}</span>
            <span className="ml-1.5 text-[#C47750]">&rarr;</span>
          </div>
        );

      case 'stories':
        return (
          <div className="bg-white border-b border-[#E8E5DD] px-4 py-3">
            <div className="flex items-center justify-center gap-4 overflow-x-auto">
              {theme.stories.items.map((item) => (
                <div key={item.id} className="flex flex-col items-center shrink-0 text-center">
                  <div
                    className={`relative w-12 h-12 rounded-full p-[2px] ${
                      item.isOffer
                        ? 'bg-gradient-to-tr from-[#C47750] via-amber-400 to-[#174C3C]'
                        : 'border-2 border-[#E8E5DD]'
                    }`}
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full rounded-full object-cover"
                    />
                    {item.isOffer && (
                      <div className="absolute inset-0 rounded-full bg-[#C47750]/20 flex items-center justify-center">
                        <Flame className="w-3.5 h-3.5 text-white fill-[#C47750]" />
                      </div>
                    )}
                    {item.isOffer && item.badge && (
                      <span className="absolute -top-1 -right-1 px-1 bg-[#C47750] text-white text-[7px] font-bold rounded-full uppercase">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="mt-1 text-[10px] font-medium text-[#242824] whitespace-nowrap">
                    {item.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );

      case 'hero': {
        const slides = theme.hero.slides;
        const activeSlide = slides[activeSlideIndex] || slides[0];
        return (
          <div className="bg-[#FAF8F3] px-4 py-4 border-b border-[#E8E5DD]">
            <div className="relative aspect-[16/9] w-full rounded-md overflow-hidden border border-[#E8E5DD] bg-zinc-900">
              {activeSlide && (
                <img
                  src={activeSlide.imageUrl}
                  alt={activeSlide.title}
                  className="w-full h-full object-cover object-center"
                />
              )}
              {slides.length > 1 && (
                <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-center gap-1.5">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setHeroSlideIdx(idx);
                      }}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === activeSlideIndex ? 'w-6 bg-white' : 'w-2 bg-white/55'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'deals':
        return (
          <div className="px-4 py-5 bg-gradient-to-b from-[#FFFDF9] to-[#FAF8F3] border-b border-[#E8E5DD] space-y-3">
            <div className="bg-white p-3 border border-[#E8E5DD] rounded flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#C47750]/15 flex items-center justify-center text-[#C47750]">
                  <Zap className="w-4 h-4 fill-[#C47750]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif text-base text-[#10382D]">{theme.deals.title}</h3>
                    {theme.deals.badgeText && (
                      <span className="px-1.5 py-0.5 rounded-full text-[8px] font-bold bg-[#C47750] text-white uppercase">
                        {theme.deals.badgeText}
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-[#73776F]">{theme.deals.subtitle}</p>
                </div>
              </div>
              <span className="px-2 py-1 bg-[#10382D] text-white text-[10px] font-mono rounded">
                05h : 42m : 18s
              </span>
            </div>

            <div className={`grid gap-2.5 ${isCompact ? 'grid-cols-2' : 'grid-cols-4'}`}>
              {[1, 2, 3, 4].slice(0, isCompact ? 2 : 4).map((idx) => (
                <div
                  key={idx}
                  className="bg-white border border-[#E8E5DD] rounded-xs p-2 space-y-1.5"
                >
                  <div className="aspect-[4/5] bg-[#F3EFE6] rounded-xs" />
                  <div className="h-2.5 w-3/4 bg-[#E8E5DD] rounded" />
                  <div className="h-2 w-1/2 bg-[#C47750]/40 rounded" />
                </div>
              ))}
            </div>
          </div>
        );

      case 'category_cards':
        return (
          <div className="px-4 py-6 bg-white border-b border-[#E8E5DD] space-y-4">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-[9px] uppercase tracking-[0.22em] text-[#C47750] font-semibold block">
                  {theme.category_cards.eyebrow}
                </span>
                <h3 className="font-serif text-lg text-[#10382D]">{theme.category_cards.title}</h3>
              </div>
              <span className="text-[10px] uppercase tracking-wider text-[#174C3C] font-semibold inline-flex items-center gap-1">
                {theme.category_cards.ctaText} <ArrowRight className="w-3 h-3" />
              </span>
            </div>

            <div className={`grid gap-3 ${isCompact ? 'grid-cols-2' : 'grid-cols-4'}`}>
              {theme.category_cards.cards.map((card, idx) => (
                <div
                  key={`${card.title}-${idx}`}
                  className="border border-[#E8E5DD] rounded-xs overflow-hidden bg-white flex flex-col"
                >
                  <div className="relative aspect-[3/4] bg-[#F3EFE6]">
                    <img
                      src={card.imageUrl}
                      alt={card.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-2.5 space-y-0.5">
                    <div className="font-serif text-xs font-medium text-[#10382D] truncate">
                      {card.title}
                    </div>
                    <div className="text-[10px] text-[#73776F] truncate">{card.subtitle}</div>
                    <div className="pt-1.5 mt-1 border-t border-[#E8E5DD]/60 text-[9px] font-semibold text-[#174C3C] flex items-center justify-between">
                      <span>Shop Now</span>
                      <ArrowRight className="w-2.5 h-2.5" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'budget':
        return (
          <div className="px-4 py-6 bg-[#FAF8F3] border-b border-[#E8E5DD] space-y-4">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-[9px] uppercase tracking-[0.22em] text-[#C47750] font-semibold block">
                  {theme.budget.eyebrow}
                </span>
                <h3 className="font-serif text-lg text-[#10382D]">{theme.budget.title}</h3>
              </div>
              <span className="text-[10px] uppercase tracking-wider text-[#174C3C] font-semibold">
                {theme.budget.ctaText} &rarr;
              </span>
            </div>

            <div className={`grid gap-3 ${isCompact ? 'grid-cols-2' : 'grid-cols-4'}`}>
              {theme.budget.stores.map((store, idx) => (
                <div
                  key={`${store.title}-${idx}`}
                  className="border border-[#E8E5DD] bg-white rounded-xs overflow-hidden"
                >
                  <div className="relative aspect-[4/3] bg-[#E8E5DD]">
                    <img
                      src={store.imageUrl}
                      alt={store.title}
                      className="w-full h-full object-cover"
                    />
                    <span
                      className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 ${store.badgeColor} text-white text-[8px] font-bold uppercase rounded-xs`}
                    >
                      {store.tag}
                    </span>
                  </div>
                  <div className="p-2.5">
                    <div className="font-serif text-xs font-medium text-[#10382D]">
                      {store.title}
                    </div>
                    <div className="text-[10px] text-[#73776F] truncate">{store.subtitle}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'collections':
        return (
          <div className="px-4 py-6 bg-[#F3EFE6]/60 border-b border-[#E8E5DD] space-y-3 text-center">
            <span className="text-[9px] uppercase tracking-[0.22em] text-[#C47750] font-semibold block">
              {theme.collections.eyebrow}
            </span>
            <h3 className="font-serif text-xl text-[#10382D]">{theme.collections.title}</h3>
            <p className="text-[10px] text-[#73776F] max-w-md mx-auto">
              {theme.collections.subtitle}
            </p>
            <div className={`grid gap-3 pt-1 ${isCompact ? 'grid-cols-1' : 'grid-cols-3'}`}>
              {['Best of Assam', 'Northeast Handloom', 'Flavours of NE'].map((label) => (
                <div
                  key={label}
                  className="bg-white border border-[#E8E5DD] p-3 rounded-xs text-left space-y-1.5"
                >
                  <div className="aspect-[16/9] bg-[#FAF8F3] border border-[#E8E5DD]/60" />
                  <div className="font-serif text-xs text-[#10382D]">{label}</div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'new_arrivals':
        return (
          <div className="px-4 py-6 bg-[#FAF8F3] border-b border-[#E8E5DD] space-y-3">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-[9px] uppercase tracking-[0.22em] text-[#C47750] font-semibold block">
                  {theme.new_arrivals.tagline}
                </span>
                <h3 className="font-serif text-lg text-[#10382D]">{theme.new_arrivals.title}</h3>
              </div>
              <span className="text-[10px] text-[#174C3C] font-semibold uppercase tracking-wider">
                {theme.new_arrivals.viewAllText} &rarr;
              </span>
            </div>
            <div className={`grid gap-2.5 ${isCompact ? 'grid-cols-2' : 'grid-cols-4'}`}>
              {[1, 2, 3, 4].slice(0, isCompact ? 2 : 4).map((idx) => (
                <div
                  key={idx}
                  className="bg-white border border-[#E8E5DD] rounded-xs p-2 space-y-1.5"
                >
                  <div className="aspect-[4/5] bg-[#F3EFE6]" />
                  <div className="h-2.5 w-2/3 bg-[#E8E5DD] rounded" />
                </div>
              ))}
            </div>
          </div>
        );

      case 'showcase':
        return (
          <div className="px-4 py-6 bg-white border-b border-[#E8E5DD] space-y-3 text-center">
            <span className="text-[9px] uppercase tracking-[0.22em] text-[#C47750] font-semibold block">
              {theme.showcase.eyebrow}
            </span>
            <h3 className="font-serif text-xl text-[#10382D]">{theme.showcase.title}</h3>
            <p className="text-[10px] text-[#73776F] max-w-md mx-auto">{theme.showcase.subtitle}</p>
            <div className={`grid gap-3 pt-1 ${isCompact ? 'grid-cols-1' : 'grid-cols-3'}`}>
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="bg-[#FAF8F3] border border-[#E8E5DD] p-2.5 rounded-xs space-y-1.5"
                >
                  <div className="aspect-[4/3] bg-white border border-[#E8E5DD]" />
                  <div className="h-2.5 w-2/3 mx-auto bg-[#E8E5DD] rounded" />
                </div>
              ))}
            </div>
          </div>
        );
    }
  };

  // Announcement renders above the simulated storefront header; rest render inside <main>
  const hasAnnouncement = theme.order.includes('announcement');
  const bodyOrder = theme.order.filter((k) => k !== 'announcement');

  return (
    <div className="w-full flex justify-center overflow-x-auto py-4 px-2 sm:px-4 bg-[#E2E8F0]/60 rounded-xl border border-[#CBD5E1]/70 min-h-[680px]">
      <div
        className={`w-full ${frameWidth} bg-[#FAF8F3] border border-[#CBD5E1] rounded-xl shadow-lg overflow-hidden transition-all duration-300 flex flex-col`}
      >
        {/* Browser Chrome Bar */}
        <div className="h-9 bg-[#F1F5F9] border-b border-[#CBD5E1] px-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <div className="px-3 py-0.5 bg-white border border-[#E2E8F0] rounded text-[10px] font-mono text-[#64748B]">
            zipal.in • Live Preview
          </div>
          <span className="text-[10px] text-[#64748B] capitalize">{viewport}</span>
        </div>

        {/* Announcement Bar */}
        {hasAnnouncement && wrapSection('announcement', renderSectionContent('announcement'))}

        {/* Simulated Storefront Header */}
        <div className="bg-white border-b border-[#E8E5DD] px-4 py-2.5 flex items-center justify-between gap-3 shrink-0">
          <span className="font-serif text-sm tracking-[0.15em] font-semibold text-[#10382D]">
            ZIPAL<span className="text-[#C47750]">.</span>IN
          </span>
          <div className="flex-1 max-w-xs hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-[#FAF8F3] border border-[#E8E5DD] rounded text-[10px] text-[#73776F]">
            <Search className="w-3 h-3" />
            <span>Search Muga silk, tea, bell metal...</span>
          </div>
          <div className="flex items-center gap-2.5 text-[#10382D]">
            <User className="w-3.5 h-3.5" />
            <Heart className="w-3.5 h-3.5" />
            <ShoppingBag className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Ordered Storefront Body Sections */}
        <div className="flex-1 overflow-y-auto">
          {bodyOrder.map((key) => wrapSection(key, renderSectionContent(key)))}
        </div>
      </div>
    </div>
  );
}
