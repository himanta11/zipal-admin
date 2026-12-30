'use client';

import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  ExternalLink,
  Loader2,
  Monitor,
  RotateCcw,
  Save,
  Smartphone,
  Tablet,
  Layers,
} from 'lucide-react';
import {
  DEFAULT_HOMEPAGE_THEME,
  HomepageSectionKey,
  HomepageThemeConfig,
  HOMEPAGE_SECTION_META,
} from '@/lib/homepage-theme';
import { getStorefrontUrl } from '@/lib/storefront-url';
import { LiveHomepagePreview } from '@/components/admin/homepage/LiveHomepagePreview';
import { SectionInspector } from '@/components/admin/homepage/SectionInspector';

interface HomepageThemeEditorProps {
  theme: HomepageThemeConfig;
  dirty: boolean;
  saving: boolean;
  onChange: (updater: (prev: HomepageThemeConfig) => HomepageThemeConfig) => void;
  onSave: () => void;
  onReset: () => void;
}

export function HomepageThemeEditor({
  theme,
  dirty,
  saving,
  onChange,
  onSave,
  onReset,
}: HomepageThemeEditorProps) {
  const [selectedSection, setSelectedSection] = useState<HomepageSectionKey>('hero');
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  const moveSection = (index: number, dir: -1 | 1) => {
    onChange((prev) => {
      const next = [...prev.order];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      if (HOMEPAGE_SECTION_META[next[index]].pinned || HOMEPAGE_SECTION_META[next[target]].pinned) {
        return prev;
      }
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, order: next };
    });
  };

  const toggleVisibility = (key: HomepageSectionKey) => {
    onChange((prev) => ({
      ...prev,
      visibility: {
        ...prev.visibility,
        [key]: !prev.visibility[key],
      },
    }));
  };

  return (
    <div className="space-y-4">
      {/* Shopify-Style Top Customizer Toolbar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl px-4 py-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <h1 className="font-serif text-lg sm:text-xl font-semibold text-[#0F172A]">
              Zipal.in Theme Editor
            </h1>
          </div>
          {dirty ? (
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold">
              Unsaved changes
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
              Live synced
            </span>
          )}
        </div>

        {/* Viewport Switcher */}
        <div className="inline-flex items-center bg-[#F1F5F9] p-1 rounded-lg border border-[#E2E8F0]">
          {[
            { id: 'desktop', icon: Monitor, label: 'Desktop' },
            { id: 'tablet', icon: Tablet, label: 'Tablet' },
            { id: 'mobile', icon: Smartphone, label: 'Mobile' },
          ].map((item) => {
            const Icon = item.icon;
            const active = viewport === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setViewport(item.id as 'desktop' | 'tablet' | 'mobile')}
                title={item.label}
                className={`px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-white text-[#10382D] shadow-xs font-semibold'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden md:inline">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="px-3 py-1.5 bg-white border border-[#CBD5E1] hover:bg-[#F8F9FA] text-[#475569] text-xs font-medium rounded-lg inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <a
            href={getStorefrontUrl('/')}
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 bg-white border border-[#CBD5E1] hover:bg-[#F8F9FA] text-[#0F172A] text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#64748B]" />
            <span className="hidden sm:inline">Live Store</span>
          </a>

          <button
            type="button"
            disabled={saving}
            onClick={onSave}
            className="px-4 py-1.5 bg-[#174C3C] hover:bg-[#10382D] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 shadow-sm disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5 text-[#C47750]" />
            )}
            <span>{saving ? 'Publishing...' : 'Save & Publish'}</span>
          </button>
        </div>
      </div>

      {/* 3-Pane Shopify Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-[260px_minmax(0,1fr)_340px] gap-4 items-start">
        {/* Left Sidebar: Sections Outline */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-xs overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#F8F9FA] flex items-center justify-between">
            <span className="text-xs font-semibold text-[#0F172A] inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#174C3C]" />
              Sections
            </span>
            <span className="text-[10px] text-[#64748B]">Click or reorder</span>
          </div>

          <div className="p-2 space-y-1">
            {theme.order.map((key, idx) => {
              const meta = HOMEPAGE_SECTION_META[key];
              const isSelected = selectedSection === key;
              const isVisible = theme.visibility[key];
              const isPinned = Boolean(meta.pinned);
              const canMoveUp = !isPinned && idx > 1;
              const canMoveDown = !isPinned && idx < theme.order.length - 1;

              return (
                <div
                  key={key}
                  onClick={() => setSelectedSection(key)}
                  className={`group flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg cursor-pointer transition-colors border ${
                    isSelected
                      ? 'bg-[#174C3C]/10 border-[#174C3C]/40 text-[#10382D]'
                      : 'bg-white border-transparent hover:bg-[#F8F9FA] text-[#334155]'
                  } ${!isVisible ? 'opacity-55' : ''}`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{meta.label}</div>
                    <div className="text-[10px] text-[#64748B] truncate">{meta.description}</div>
                  </div>

                  <div
                    className="flex items-center gap-0.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {!isPinned && (
                      <>
                        <button
                          type="button"
                          disabled={!canMoveUp}
                          onClick={() => moveSection(idx, -1)}
                          title="Move section up"
                          className="p-1 text-[#64748B] hover:text-[#0F172A] disabled:opacity-25"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={!canMoveDown}
                          onClick={() => moveSection(idx, 1)}
                          title="Move section down"
                          className="p-1 text-[#64748B] hover:text-[#0F172A] disabled:opacity-25"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleVisibility(key)}
                      title={isVisible ? 'Hide section' : 'Show section'}
                      className="p-1 text-[#64748B] hover:text-[#174C3C]"
                    >
                      {isVisible ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 text-amber-600" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Center Canvas: Interactive Storefront Preview */}
        <LiveHomepagePreview
          theme={theme}
          selectedSection={selectedSection}
          onSelectSection={setSelectedSection}
          viewport={viewport}
        />

        {/* Right Sidebar: Selected Section Property Inspector */}
        <SectionInspector
          theme={theme}
          selectedSection={selectedSection}
          onChange={onChange}
        />
      </div>
    </div>
  );
}
