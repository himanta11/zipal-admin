'use client';

import React, { useState, useEffect } from 'react';
import { Compass, Save, Eye, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { HomepageSection } from '@/lib/supabase/types';
import { getStorefrontUrl } from '@/lib/storefront-url';

export default function AdminHomepageEditorPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<{ text: string; isError?: boolean } | null>(null);

  // Sections State
  const [announcementText, setAnnouncementText] = useState('');
  const [announcementLink, setAnnouncementLink] = useState('');
  const [announcementVisible, setAnnouncementVisible] = useState(true);

  // Hero
  const [heroHeadline, setHeroHeadline] = useState('');
  const [heroSubheadline, setHeroSubheadline] = useState('');
  const [heroCtaPrimaryText, setHeroCtaPrimaryText] = useState('');
  const [heroCtaPrimaryLink, setHeroCtaPrimaryLink] = useState('');
  const [heroCtaSecondaryText, setHeroCtaSecondaryText] = useState('');
  const [heroCtaSecondaryLink, setHeroCtaSecondaryLink] = useState('');
  const [heroDesktopImg, setHeroDesktopImg] = useState('');
  const [heroMobileImg, setHeroMobileImg] = useState('');

  // Brand Story
  const [storyHeadline, setStoryHeadline] = useState('');
  const [storyText, setStoryText] = useState('');
  const [storyImg, setStoryImg] = useState('');
  const [storyCtaText, setStoryCtaText] = useState('');
  const [storyCtaLink, setStoryCtaLink] = useState('');

  const fetchSections = async () => {
    setLoading(true);
    try {
      const { data } = await supabase.from('homepage_sections').select('*');
      if (data) {
        data.forEach((sec: HomepageSection) => {
          if (sec.section_key === 'announcement') {
            setAnnouncementText(sec.content.text || '');
            setAnnouncementLink(sec.content.link || '');
            setAnnouncementVisible(sec.content.is_visible !== false);
          } else if (sec.section_key === 'hero') {
            setHeroHeadline(sec.content.headline || '');
            setHeroSubheadline(sec.content.subheadline || '');
            setHeroCtaPrimaryText(sec.content.cta_primary_text || '');
            setHeroCtaPrimaryLink(sec.content.cta_primary_link || '');
            setHeroCtaSecondaryText(sec.content.cta_secondary_text || '');
            setHeroCtaSecondaryLink(sec.content.cta_secondary_link || '');
            setHeroDesktopImg(sec.content.desktop_image || '');
            setHeroMobileImg(sec.content.mobile_image || '');
          } else if (sec.section_key === 'story') {
            setStoryHeadline(sec.content.headline || '');
            setStoryText(sec.content.story_text || '');
            setStoryImg(sec.content.image_url || '');
            setStoryCtaText(sec.content.cta_text || '');
            setStoryCtaLink(sec.content.cta_link || '');
          }
        });
      }
    } catch (err: any) {
      console.error('Error fetching homepage sections:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSections();
  }, []);

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotification(null);

    try {
      // 1. Update announcement
      await supabase.from('homepage_sections').upsert(
        {
          section_key: 'announcement',
          title: 'Announcement Bar',
          content: {
            text: announcementText,
            link: announcementLink,
            is_visible: announcementVisible,
          },
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'section_key' }
      );

      // 2. Update hero
      await supabase.from('homepage_sections').upsert(
        {
          section_key: 'hero',
          title: 'Editorial Hero',
          content: {
            headline: heroHeadline,
            subheadline: heroSubheadline,
            cta_primary_text: heroCtaPrimaryText,
            cta_primary_link: heroCtaPrimaryLink,
            cta_secondary_text: heroCtaSecondaryText,
            cta_secondary_link: heroCtaSecondaryLink,
            desktop_image: heroDesktopImg,
            mobile_image: heroMobileImg,
          },
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'section_key' }
      );

      // 3. Update story
      await supabase.from('homepage_sections').upsert(
        {
          section_key: 'story',
          title: 'Brand Story',
          content: {
            headline: storyHeadline,
            story_text: storyText,
            image_url: storyImg,
            cta_text: storyCtaText,
            cta_link: storyCtaLink,
          },
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'section_key' }
      );

      setNotification({ text: 'Homepage content successfully published to storefront!' });
    } catch (err: any) {
      setNotification({ text: err.message, isError: true });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#0F172A]">
            Homepage Content Editor
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Edit announcement banner, hero banner titles and imagery, and the cultural brand story in real-time.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={getStorefrontUrl('/')}
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-2 bg-white border border-[#E2E8F0] text-xs font-semibold rounded-lg text-[#0F172A] hover:bg-[#F8F9FA] flex items-center gap-1.5 shadow-xs"
          >
            <Eye className="w-3.5 h-3.5 text-[#64748B]" />
            <span>Preview Storefront</span>
          </a>

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveAll}
            className="px-5 py-2 bg-[#174C3C] hover:bg-[#10382D] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5 text-[#C47750]" />
            <span>{saving ? 'Publishing...' : 'Publish to Storefront'}</span>
          </button>
        </div>
      </div>

      {notification && (
        <div
          className={`p-3 text-xs rounded-lg flex items-center justify-between ${
            notification.isError
              ? 'bg-red-50 text-red-700 border border-red-200'
              : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
          }`}
        >
          <span>{notification.text}</span>
          <button type="button" onClick={() => setNotification(null)} className="font-bold text-sm">
            &times;
          </button>
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-xs text-[#64748B]">Loading current homepage sections...</div>
      ) : (
        <form onSubmit={handleSaveAll} className="space-y-8">
          {/* Section 1: Announcement Bar */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
              <h2 className="font-serif text-base font-semibold text-[#0F172A]">
                1. Top Announcement Bar
              </h2>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#10382D] cursor-pointer">
                <input
                  type="checkbox"
                  checked={announcementVisible}
                  onChange={(e) => setAnnouncementVisible(e.target.checked)}
                  className="rounded text-[#174C3C]"
                />
                <span>Visible on Site</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-[#475569] font-semibold mb-1">
                  Promotional Announcement Message
                </label>
                <input
                  type="text"
                  value={announcementText}
                  onChange={(e) => setAnnouncementText(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                />
              </div>
              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Destination URL
                </label>
                <input
                  type="text"
                  value={announcementLink}
                  onChange={(e) => setAnnouncementLink(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Editorial Hero Banner */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-4">
            <h2 className="font-serif text-base font-semibold text-[#0F172A] pb-2 border-b border-[#E2E8F0]">
              2. Editorial Hero Section
            </h2>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Main Headline (Large Serif)
                </label>
                <input
                  type="text"
                  value={heroHeadline}
                  onChange={(e) => setHeroHeadline(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg font-serif text-lg text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Subheadline / Editorial Description
                </label>
                <textarea
                  rows={2}
                  value={heroSubheadline}
                  onChange={(e) => setHeroSubheadline(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">
                    Primary CTA Label
                  </label>
                  <input
                    type="text"
                    value={heroCtaPrimaryText}
                    onChange={(e) => setHeroCtaPrimaryText(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">
                    Primary CTA Link
                  </label>
                  <input
                    type="text"
                    value={heroCtaPrimaryLink}
                    onChange={(e) => setHeroCtaPrimaryLink(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">
                    Secondary CTA Label
                  </label>
                  <input
                    type="text"
                    value={heroCtaSecondaryText}
                    onChange={(e) => setHeroCtaSecondaryText(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">
                    Secondary CTA Link
                  </label>
                  <input
                    type="text"
                    value={heroCtaSecondaryLink}
                    onChange={(e) => setHeroCtaSecondaryLink(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">
                    Desktop Hero Image URL
                  </label>
                  <input
                    type="url"
                    value={heroDesktopImg}
                    onChange={(e) => setHeroDesktopImg(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">
                    Mobile Hero Image URL
                  </label>
                  <input
                    type="url"
                    value={heroMobileImg}
                    onChange={(e) => setHeroMobileImg(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Brand Story */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-4">
            <h2 className="font-serif text-base font-semibold text-[#0F172A] pb-2 border-b border-[#E2E8F0]">
              3. Cultural Brand Story
            </h2>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  value={storyHeadline}
                  onChange={(e) => setStoryHeadline(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg font-serif text-lg text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Story Paragraph
                </label>
                <textarea
                  rows={4}
                  value={storyText}
                  onChange={(e) => setStoryText(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">
                    Story Image URL
                  </label>
                  <input
                    type="url"
                    value={storyImg}
                    onChange={(e) => setStoryImg(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">
                    Button Label
                  </label>
                  <input
                    type="text"
                    value={storyCtaText}
                    onChange={(e) => setStoryCtaText(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
