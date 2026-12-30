'use client';

import React, { useState, useEffect } from 'react';
import { FileText, Edit2, Save, ExternalLink } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { ContentPage } from '@/lib/supabase/types';
import { getStorefrontUrl } from '@/lib/storefront-url';

export default function AdminPagesManager() {
  const supabase = createClient();
  const [pages, setPages] = useState<ContentPage[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedPage, setSelectedPage] = useState<ContentPage | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [content, setContent] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<{ text: string; isError?: boolean } | null>(null);

  const fetchPages = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('content_pages')
        .select('*')
        .order('title');
      if (data) {
        setPages(data as ContentPage[]);
        if (!selectedPage && data.length > 0) {
          selectPage(data[0] as ContentPage);
        }
      }
    } catch (err: any) {
      console.error('Error fetching content pages', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPages();
  }, []);

  const selectPage = (page: ContentPage) => {
    setSelectedPage(page);
    setTitle(page.title);
    setSlug(page.slug);
    setContent(page.content);
    setMetaTitle(page.meta_title || '');
    setMetaDescription(page.meta_description || '');
    setIsPublished(page.is_published);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPage) return;

    setSaving(true);
    setNotification(null);

    try {
      const payload = {
        title: title.trim(),
        content: content.trim(),
        meta_title: metaTitle.trim(),
        meta_description: metaDescription.trim(),
        is_published: isPublished,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('content_pages')
        .update(payload)
        .eq('id', selectedPage.id);

      if (error) throw error;

      setNotification({ text: `Page "${payload.title}" saved successfully!` });
      fetchPages();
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
            Policy & Content Pages
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Manage legal disclosures, client service policies, origins narrative, and FAQs.
          </p>
        </div>

        {selectedPage && (
          <a
            href={getStorefrontUrl(`/pages/${selectedPage.slug}`)}
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-2 bg-white border border-[#E2E8F0] text-xs font-semibold rounded-lg text-[#0F172A] hover:bg-[#F8F9FA] flex items-center gap-1.5 shadow-xs"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#64748B]" />
            <span>View Live Page</span>
          </a>
        )}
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Pages Sidebar List */}
        <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs space-y-2">
          <h2 className="font-serif text-sm font-semibold text-[#0F172A] pb-2 border-b border-[#E2E8F0] mb-3">
            Available Pages
          </h2>

          <div className="space-y-1">
            {pages.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => selectPage(p)}
                className={`w-full text-left p-3 rounded-lg text-xs transition-colors flex items-center justify-between ${
                  selectedPage?.id === p.id
                    ? 'bg-[#10382D] text-white font-medium shadow-xs'
                    : 'text-[#475569] hover:bg-[#F8F9FA]'
                }`}
              >
                <span>{p.title}</span>
                <span className="font-mono text-[10px] opacity-70">/{p.slug}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Editor Area */}
        <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs">
          {selectedPage ? (
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                <div>
                  <h3 className="font-serif text-base font-semibold text-[#0F172A]">
                    Editing: {selectedPage.title}
                  </h3>
                  <span className="font-mono text-[11px] text-[#64748B]">
                    Slug: /pages/{selectedPage.slug}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-[#174C3C] hover:bg-[#10382D] text-white font-semibold rounded-lg flex items-center gap-1.5 uppercase tracking-wider text-[11px]"
                >
                  <Save className="w-3.5 h-3.5 text-[#C47750]" />
                  <span>{saving ? 'Saving...' : 'Save Page'}</span>
                </button>
              </div>

              <div>
                <label className="block text-[#475569] font-semibold mb-1">Page Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Full Document Body
                </label>
                <textarea
                  rows={14}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full p-3 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A] leading-relaxed font-sans text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">
                    SEO Meta Title
                  </label>
                  <input
                    type="text"
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">
                    SEO Meta Description
                  </label>
                  <input
                    type="text"
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="rounded text-[#174C3C]"
                />
                <span>Published and accessible publicly</span>
              </label>
            </form>
          ) : (
            <p className="text-xs text-[#64748B]">Select a page from the sidebar to edit.</p>
          )}
        </div>
      </div>
    </div>
  );
}
