'use client';

import React from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import {
  HomepageSectionKey,
  HomepageThemeConfig,
  HOMEPAGE_SECTION_META,
  HeroSlideConfig,
} from '@/lib/homepage-theme';
import { SingleImageUpload } from '@/components/admin/SingleImageUpload';

interface SectionInspectorProps {
  theme: HomepageThemeConfig;
  selectedSection: HomepageSectionKey;
  onChange: (updater: (prev: HomepageThemeConfig) => HomepageThemeConfig) => void;
}

const INPUT_CLASS =
  'w-full p-2 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-xs text-[#0F172A] focus:outline-none focus:border-[#174C3C]';

const ANNOUNCEMENT_SWATCHES = ['#10382D', '#174C3C', '#C47750', '#1E293B'];

export function SectionInspector({
  theme,
  selectedSection,
  onChange,
}: SectionInspectorProps) {
  const meta = HOMEPAGE_SECTION_META[selectedSection];
  const isVisible = theme.visibility[selectedSection];

  const toggleVisibility = () => {
    onChange((prev) => ({
      ...prev,
      visibility: {
        ...prev.visibility,
        [selectedSection]: !prev.visibility[selectedSection],
      },
    }));
  };

  const addHeroSlide = () => {
    const newSlide: HeroSlideConfig = {
      id: `slide-${Date.now()}`,
      title: 'New Promotional Banner',
      subtitle: 'Curated Assam Heritage Showcase',
      imageUrl: '/banners/banner-magh-bihu.jpg',
      linkUrl: '/shop',
      badge: 'Featured',
    };
    onChange((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        slides: [...prev.hero.slides, newSlide],
      },
    }));
  };

  const moveHeroSlide = (index: number, dir: -1 | 1) => {
    onChange((prev) => {
      const next = [...prev.hero.slides];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, hero: { ...prev.hero, slides: next } };
    });
  };

  const removeHeroSlide = (index: number) => {
    onChange((prev) => {
      if (prev.hero.slides.length <= 1) return prev;
      return {
        ...prev,
        hero: {
          ...prev.hero,
          slides: prev.hero.slides.filter((_, i) => i !== index),
        },
      };
    });
  };

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-xs flex flex-col overflow-hidden">
      {/* Inspector Header */}
      <div className="p-4 border-b border-[#E2E8F0] bg-[#F8F9FA] flex items-start justify-between gap-3">
        <div>
          <span className="text-[10px] uppercase tracking-wider font-semibold text-[#C47750]">
            Section Settings
          </span>
          <h3 className="font-serif text-base font-semibold text-[#0F172A]">{meta.label}</h3>
          <p className="text-[11px] text-[#64748B] mt-0.5">{meta.description}</p>
        </div>

        <button
          type="button"
          onClick={toggleVisibility}
          title={isVisible ? 'Hide section' : 'Show section'}
          className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 ${
            isVisible
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-zinc-100 border-zinc-200 text-zinc-600'
          }`}
        >
          {isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          {isVisible ? 'Visible' : 'Hidden'}
        </button>
      </div>

      {/* Inspector Body */}
      <div className="p-4 space-y-4 text-xs overflow-y-auto max-h-[640px]">
        {selectedSection === 'announcement' && (
          <>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">
                Announcement Message
              </label>
              <textarea
                rows={2}
                value={theme.announcement.text}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    announcement: { ...p.announcement, text: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-[#475569] font-semibold mb-1">Destination Link</label>
              <input
                type="text"
                value={theme.announcement.link}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    announcement: { ...p.announcement, link: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-[#475569] font-semibold mb-1.5">
                Bar Background Color
              </label>
              <div className="flex items-center gap-2">
                {ANNOUNCEMENT_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() =>
                      onChange((p) => ({
                        ...p,
                        announcement: { ...p.announcement, bgColor: hex },
                      }))
                    }
                    style={{ backgroundColor: hex }}
                    className={`w-7 h-7 rounded-full border-2 transition-transform ${
                      theme.announcement.bgColor === hex
                        ? 'border-[#0F172A] scale-110'
                        : 'border-white shadow'
                    }`}
                  />
                ))}
                <input
                  type="text"
                  value={theme.announcement.bgColor}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      announcement: { ...p.announcement, bgColor: e.target.value },
                    }))
                  }
                  className="w-24 p-1.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded text-[11px] font-mono"
                />
              </div>
            </div>
          </>
        )}

        {selectedSection === 'hero' && (
          <>
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-[#475569] font-semibold">Slideshow Interval</label>
                <span className="text-[10px] text-[#64748B]">Used when 2+ slides are active</span>
              </div>
              <select
                value={theme.hero.autoplayMs}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    hero: { ...p.hero, autoplayMs: Number(e.target.value) },
                  }))
                }
                className="p-1.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-xs"
              >
                <option value={3000}>3 seconds</option>
                <option value={5000}>5 seconds</option>
                <option value={7000}>7 seconds</option>
              </select>
            </div>

            <div className="space-y-4">
              {theme.hero.slides.map((slide, idx) => (
                <div
                  key={slide.id}
                  className="p-3 bg-[#F8F9FA] border border-[#E2E8F0] rounded-xl space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#0F172A]">Slide {idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveHeroSlide(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 text-[#64748B] hover:text-[#0F172A] disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveHeroSlide(idx, 1)}
                        disabled={idx === theme.hero.slides.length - 1}
                        className="p-1 text-[#64748B] hover:text-[#0F172A] disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      {theme.hero.slides.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeHeroSlide(idx)}
                          className="p-1 text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <SingleImageUpload
                    label="Banner Image"
                    folder="homepage"
                    value={slide.imageUrl}
                    onChange={(url) =>
                      onChange((p) => ({
                        ...p,
                        hero: {
                          ...p.hero,
                          slides: p.hero.slides.map((s, i) =>
                            i === idx ? { ...s, imageUrl: url } : s
                          ),
                        },
                      }))
                    }
                    emptyPrompt="Upload 16:9 hero banner image"
                  />

                  <div>
                    <label className="block text-[#475569] font-semibold mb-1">
                      Banner Title / Alt
                    </label>
                    <input
                      type="text"
                      value={slide.title}
                      onChange={(e) =>
                        onChange((p) => ({
                          ...p,
                          hero: {
                            ...p.hero,
                            slides: p.hero.slides.map((s, i) =>
                              i === idx ? { ...s, title: e.target.value } : s
                            ),
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label className="block text-[#475569] font-semibold mb-1">Click Link URL</label>
                    <input
                      type="text"
                      value={slide.linkUrl}
                      onChange={(e) =>
                        onChange((p) => ({
                          ...p,
                          hero: {
                            ...p.hero,
                            slides: p.hero.slides.map((s, i) =>
                              i === idx ? { ...s, linkUrl: e.target.value } : s
                            ),
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addHeroSlide}
              className="w-full py-2 border border-dashed border-[#174C3C] text-[#174C3C] hover:bg-[#174C3C]/5 rounded-lg font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Add Hero Slide
            </button>
          </>
        )}

        {selectedSection === 'stories' && (
          <div className="space-y-3">
            {theme.stories.items.map((item, idx) => (
              <div
                key={item.id}
                className="p-3 bg-[#F8F9FA] border border-[#E2E8F0] rounded-xl space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#0F172A]">Story {idx + 1}</span>
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-[#475569] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(item.isOffer)}
                      onChange={(e) =>
                        onChange((p) => ({
                          ...p,
                          stories: {
                            items: p.stories.items.map((it, i) =>
                              i === idx
                                ? { ...it, isOffer: e.target.checked, badge: e.target.checked ? it.badge || 'HOT' : '' }
                                : it
                            ),
                          },
                        }))
                      }
                      className="rounded text-[#174C3C]"
                    />
                    Highlight Pill
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[#475569] font-semibold mb-1">Label</label>
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) =>
                        onChange((p) => ({
                          ...p,
                          stories: {
                            items: p.stories.items.map((it, i) =>
                              i === idx ? { ...it, name: e.target.value } : it
                            ),
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className="block text-[#475569] font-semibold mb-1">Link</label>
                    <input
                      type="text"
                      value={item.href}
                      onChange={(e) =>
                        onChange((p) => ({
                          ...p,
                          stories: {
                            items: p.stories.items.map((it, i) =>
                              i === idx ? { ...it, href: e.target.value } : it
                            ),
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <SingleImageUpload
                  label="Story Thumbnail"
                  folder="homepage"
                  value={item.imageUrl}
                  onChange={(url) =>
                    onChange((p) => ({
                      ...p,
                      stories: {
                        items: p.stories.items.map((it, i) =>
                          i === idx ? { ...it, imageUrl: url } : it
                        ),
                      },
                    }))
                  }
                />
              </div>
            ))}
          </div>
        )}

        {selectedSection === 'deals' && (
          <>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">Section Title</label>
              <input
                type="text"
                value={theme.deals.title}
                onChange={(e) =>
                  onChange((p) => ({ ...p, deals: { ...p.deals, title: e.target.value } }))
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">Subtitle</label>
              <textarea
                rows={2}
                value={theme.deals.subtitle}
                onChange={(e) =>
                  onChange((p) => ({ ...p, deals: { ...p.deals, subtitle: e.target.value } }))
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">Badge Pill Text</label>
              <input
                type="text"
                value={theme.deals.badgeText}
                onChange={(e) =>
                  onChange((p) => ({ ...p, deals: { ...p.deals, badgeText: e.target.value } }))
                }
                className={INPUT_CLASS}
              />
            </div>
          </>
        )}

        {selectedSection === 'category_cards' && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[#475569] font-semibold mb-1">Eyebrow</label>
                <input
                  type="text"
                  value={theme.category_cards.eyebrow}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      category_cards: { ...p.category_cards, eyebrow: e.target.value },
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-[#475569] font-semibold mb-1">Heading</label>
                <input
                  type="text"
                  value={theme.category_cards.title}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      category_cards: { ...p.category_cards, title: e.target.value },
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="space-y-3 pt-1">
              {theme.category_cards.cards.map((card, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-[#F8F9FA] border border-[#E2E8F0] rounded-xl space-y-2.5"
                >
                  <span className="font-semibold text-[#0F172A] block">Card {idx + 1}</span>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[#475569] font-semibold mb-1">Title</label>
                      <input
                        type="text"
                        value={card.title}
                        onChange={(e) =>
                          onChange((p) => ({
                            ...p,
                            category_cards: {
                              ...p.category_cards,
                              cards: p.category_cards.cards.map((c, i) =>
                                i === idx ? { ...c, title: e.target.value } : c
                              ),
                            },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className="block text-[#475569] font-semibold mb-1">Subtitle</label>
                      <input
                        type="text"
                        value={card.subtitle}
                        onChange={(e) =>
                          onChange((p) => ({
                            ...p,
                            category_cards: {
                              ...p.category_cards,
                              cards: p.category_cards.cards.map((c, i) =>
                                i === idx ? { ...c, subtitle: e.target.value } : c
                              ),
                            },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[#475569] font-semibold mb-1">Link URL</label>
                    <input
                      type="text"
                      value={card.href}
                      onChange={(e) =>
                        onChange((p) => ({
                          ...p,
                          category_cards: {
                            ...p.category_cards,
                            cards: p.category_cards.cards.map((c, i) =>
                              i === idx ? { ...c, href: e.target.value } : c
                            ),
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <SingleImageUpload
                    label="Card Image (3:4)"
                    folder="homepage"
                    value={card.imageUrl}
                    onChange={(url) =>
                      onChange((p) => ({
                        ...p,
                        category_cards: {
                          ...p.category_cards,
                          cards: p.category_cards.cards.map((c, i) =>
                            i === idx ? { ...c, imageUrl: url } : c
                          ),
                        },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </>
        )}

        {selectedSection === 'budget' && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[#475569] font-semibold mb-1">Eyebrow</label>
                <input
                  type="text"
                  value={theme.budget.eyebrow}
                  onChange={(e) =>
                    onChange((p) => ({ ...p, budget: { ...p.budget, eyebrow: e.target.value } }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-[#475569] font-semibold mb-1">Heading</label>
                <input
                  type="text"
                  value={theme.budget.title}
                  onChange={(e) =>
                    onChange((p) => ({ ...p, budget: { ...p.budget, title: e.target.value } }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="space-y-3">
              {theme.budget.stores.map((store, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-[#F8F9FA] border border-[#E2E8F0] rounded-xl space-y-2.5"
                >
                  <span className="font-semibold text-[#0F172A] block">Price Hub {idx + 1}</span>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[#475569] font-semibold mb-1">Title</label>
                      <input
                        type="text"
                        value={store.title}
                        onChange={(e) =>
                          onChange((p) => ({
                            ...p,
                            budget: {
                              ...p.budget,
                              stores: p.budget.stores.map((s, i) =>
                                i === idx ? { ...s, title: e.target.value } : s
                              ),
                            },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className="block text-[#475569] font-semibold mb-1">Badge Tag</label>
                      <input
                        type="text"
                        value={store.tag}
                        onChange={(e) =>
                          onChange((p) => ({
                            ...p,
                            budget: {
                              ...p.budget,
                              stores: p.budget.stores.map((s, i) =>
                                i === idx ? { ...s, tag: e.target.value } : s
                              ),
                            },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[#475569] font-semibold mb-1">Subtitle</label>
                    <input
                      type="text"
                      value={store.subtitle}
                      onChange={(e) =>
                        onChange((p) => ({
                          ...p,
                          budget: {
                            ...p.budget,
                            stores: p.budget.stores.map((s, i) =>
                              i === idx ? { ...s, subtitle: e.target.value } : s
                            ),
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className="block text-[#475569] font-semibold mb-1">Link</label>
                    <input
                      type="text"
                      value={store.link}
                      onChange={(e) =>
                        onChange((p) => ({
                          ...p,
                          budget: {
                            ...p.budget,
                            stores: p.budget.stores.map((s, i) =>
                              i === idx ? { ...s, link: e.target.value } : s
                            ),
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <SingleImageUpload
                    label="Hub Image"
                    folder="homepage"
                    value={store.imageUrl}
                    onChange={(url) =>
                      onChange((p) => ({
                        ...p,
                        budget: {
                          ...p.budget,
                          stores: p.budget.stores.map((s, i) =>
                            i === idx ? { ...s, imageUrl: url } : s
                          ),
                        },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </>
        )}

        {selectedSection === 'collections' && (
          <>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">Eyebrow</label>
              <input
                type="text"
                value={theme.collections.eyebrow}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    collections: { ...p.collections, eyebrow: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">Heading</label>
              <input
                type="text"
                value={theme.collections.title}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    collections: { ...p.collections, title: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">Description</label>
              <textarea
                rows={3}
                value={theme.collections.subtitle}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    collections: { ...p.collections, subtitle: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>
          </>
        )}

        {selectedSection === 'new_arrivals' && (
          <>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">Tagline</label>
              <input
                type="text"
                value={theme.new_arrivals.tagline}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    new_arrivals: { ...p.new_arrivals, tagline: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">Heading</label>
              <input
                type="text"
                value={theme.new_arrivals.title}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    new_arrivals: { ...p.new_arrivals, title: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[#475569] font-semibold mb-1">View All Label</label>
                <input
                  type="text"
                  value={theme.new_arrivals.viewAllText}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      new_arrivals: { ...p.new_arrivals, viewAllText: e.target.value },
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-[#475569] font-semibold mb-1">View All Link</label>
                <input
                  type="text"
                  value={theme.new_arrivals.viewAllLink}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      new_arrivals: { ...p.new_arrivals, viewAllLink: e.target.value },
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </>
        )}

        {selectedSection === 'showcase' && (
          <>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">Eyebrow</label>
              <input
                type="text"
                value={theme.showcase.eyebrow}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    showcase: { ...p.showcase, eyebrow: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">Heading</label>
              <input
                type="text"
                value={theme.showcase.title}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    showcase: { ...p.showcase, title: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">Description</label>
              <textarea
                rows={3}
                value={theme.showcase.subtitle}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    showcase: { ...p.showcase, subtitle: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
