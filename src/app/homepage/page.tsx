'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { HomepageSection } from '@/lib/supabase/types';
import {
  buildHomepageThemeConfig,
  DEFAULT_HOMEPAGE_THEME,
  HomepageThemeConfig,
} from '@/lib/homepage-theme';
import { runAdminMutation } from '@/lib/admin-save';
import { HomepageThemeEditor } from '@/components/admin/homepage/HomepageThemeEditor';

export default function AdminHomepageEditorPage() {
  const supabase = createClient();
  const [theme, setTheme] = useState<HomepageThemeConfig>(DEFAULT_HOMEPAGE_THEME);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [notification, setNotification] = useState<{ text: string; isError?: boolean } | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadTheme = async () => {
      setLoading(true);
      try {
        const timeoutFallback = new Promise<{ data: HomepageSection[] | null }>((resolve) =>
          setTimeout(() => resolve({ data: null }), 8000)
        );
        const queryPromise = supabase.from('homepage_sections').select('*');
        const res = await Promise.race([queryPromise, timeoutFallback]);
        if (!cancelled && res?.data && res.data.length > 0) {
          setTheme(buildHomepageThemeConfig(res.data as HomepageSection[]));
        }
      } catch (err) {
        console.warn('Homepage theme load skipped:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadTheme();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleThemeChange = (
    updater: (prev: HomepageThemeConfig) => HomepageThemeConfig
  ) => {
    setTheme((prev) => updater(prev));
    setDirty(true);
  };

  const handleReset = () => {
    setTheme(DEFAULT_HOMEPAGE_THEME);
    setDirty(true);
    setNotification({ text: 'Loaded default homepage layout. Click Save & Publish to apply live.' });
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setNotification(null);

    try {
      const now = new Date().toISOString();
      const rows = [
        {
          section_key: 'theme_layout',
          title: 'Theme Layout & Visibility',
          content: {
            order: theme.order,
            visibility: theme.visibility,
          },
          is_visible: true,
          display_order: 0,
          updated_at: now,
        },
        {
          section_key: 'announcement',
          title: 'Announcement Bar',
          content: {
            ...theme.announcement,
            is_visible: theme.visibility.announcement,
          },
          is_visible: theme.visibility.announcement,
          display_order: theme.order.indexOf('announcement'),
          updated_at: now,
        },
        {
          section_key: 'stories',
          title: 'Quick Category Strip',
          content: theme.stories,
          is_visible: theme.visibility.stories,
          display_order: theme.order.indexOf('stories'),
          updated_at: now,
        },
        {
          section_key: 'hero',
          title: 'Hero Banner Slideshow',
          content: theme.hero,
          is_visible: theme.visibility.hero,
          display_order: theme.order.indexOf('hero'),
          updated_at: now,
        },
        {
          section_key: 'deals',
          title: 'Deals of the Day',
          content: theme.deals,
          is_visible: theme.visibility.deals,
          display_order: theme.order.indexOf('deals'),
          updated_at: now,
        },
        {
          section_key: 'category_cards',
          title: 'Shop by Category',
          content: theme.category_cards,
          is_visible: theme.visibility.category_cards,
          display_order: theme.order.indexOf('category_cards'),
          updated_at: now,
        },
        {
          section_key: 'budget',
          title: 'Shop by Budget',
          content: theme.budget,
          is_visible: theme.visibility.budget,
          display_order: theme.order.indexOf('budget'),
          updated_at: now,
        },
        {
          section_key: 'collections',
          title: 'Featured Collections',
          content: theme.collections,
          is_visible: theme.visibility.collections,
          display_order: theme.order.indexOf('collections'),
          updated_at: now,
        },
        {
          section_key: 'new_arrivals',
          title: 'Trending New Arrivals',
          content: theme.new_arrivals,
          is_visible: theme.visibility.new_arrivals,
          display_order: theme.order.indexOf('new_arrivals'),
          updated_at: now,
        },
        {
          section_key: 'showcase',
          title: "Curator's Showcase",
          content: theme.showcase,
          is_visible: theme.visibility.showcase,
          display_order: theme.order.indexOf('showcase'),
          updated_at: now,
        },
      ];

      await runAdminMutation(
        supabase.from('homepage_sections').upsert(rows, { onConflict: 'section_key' }),
        10000
      );

      setDirty(false);
      setNotification({ text: 'Homepage theme published to Zipal.in storefront!' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to publish homepage theme.';
      setNotification({ text: message, isError: true });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {notification && (
        <div
          className={`p-3 text-xs rounded-lg flex items-center justify-between ${
            notification.isError
              ? 'bg-red-50 text-red-700 border border-red-200'
              : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
          }`}
        >
          <span>{notification.text}</span>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="font-bold text-sm"
          >
            &times;
          </button>
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-xs text-[#64748B] bg-white border border-[#E2E8F0] rounded-xl">
          Loading Shopify-style homepage theme editor...
        </div>
      ) : (
        <HomepageThemeEditor
          theme={theme}
          dirty={dirty}
          saving={saving}
          onChange={handleThemeChange}
          onSave={handleSaveAll}
          onReset={handleReset}
        />
      )}
    </div>
  );
}
