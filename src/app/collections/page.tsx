'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Plus, FolderKanban, Edit2, Trash2, Save, ExternalLink, AlertCircle, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Collection } from '@/lib/supabase/types';
import { SingleImageUpload } from '@/components/admin/SingleImageUpload';
import { runAdminMutation } from '@/lib/admin-save';
import { getStorefrontUrl } from '@/lib/storefront-url';

export default function AdminCollectionsPage() {
  const supabase = createClient();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCol, setEditingCol] = useState<Collection | null>(null);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [displayOrder, setDisplayOrder] = useState<number | string>(0);
  const [isPublished, setIsPublished] = useState(true);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ text: string; isError?: boolean } | null>(null);

  const fetchCollections = async () => {
    setLoading(true);
    try {
      const timeoutFallback = new Promise<{ data: Collection[] | null }>((resolve) =>
        setTimeout(() => resolve({ data: null }), 8000)
      );
      const queryPromise = supabase
        .from('collections')
        .select('*')
        .order('display_order', { ascending: true });
      const res = await Promise.race([queryPromise, timeoutFallback]);
      if (res?.data) setCollections(res.data as Collection[]);
    } catch (err) {
      console.warn('Collections fetch skipped:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollections();
  }, []);

  const openCreateModal = () => {
    setEditingCol(null);
    setTitle('');
    setSlug('');
    setDescription('');
    setImageUrl('');
    setDisplayOrder(collections.length + 1);
    setIsPublished(true);
    setSaveError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (col: Collection) => {
    setEditingCol(col);
    setTitle(col.title);
    setSlug(col.slug);
    setDescription(col.description || '');
    setImageUrl(col.image_url || '');
    setDisplayOrder(col.display_order);
    setIsPublished(col.is_published);
    setSaveError(null);
    setIsModalOpen(true);
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!editingCol) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '')
      );
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setSaveError('Collection title is required.');
      return;
    }

    setSaving(true);
    setSaveError(null);

    try {
      const generatedSlug =
        slug.trim() ||
        title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '');

      const payload = {
        title: title.trim(),
        slug: generatedSlug,
        description: description.trim() || null,
        image_url: imageUrl.trim() || null,
        display_order: Number(displayOrder || 0),
        is_published: isPublished,
      };

      if (editingCol) {
        await runAdminMutation(
          supabase.from('collections').update(payload).eq('id', editingCol.id)
        );
        setNotification({ text: `Collection "${payload.title}" updated.` });
      } else {
        await runAdminMutation(supabase.from('collections').insert(payload));
        setNotification({ text: `Collection "${payload.title}" created.` });
      }

      setIsModalOpen(false);
      fetchCollections();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save collection.';
      setSaveError(message);
      setNotification({ text: message, isError: true });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (col: Collection) => {
    if (!window.confirm(`Delete collection "${col.title}"?`)) return;
    try {
      const { error } = await supabase.from('collections').delete().eq('id', col.id);
      if (error) throw error;
      setNotification({ text: `Collection "${col.title}" deleted.` });
      fetchCollections();
    } catch (err: any) {
      setNotification({ text: err.message, isError: true });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#0F172A]">
            Curated Collections
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Create thematic showcases like &apos;Best of Assam&apos;, &apos;Northeast Handloom&apos;, and festive gift edits.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-4 py-2 bg-[#174C3C] hover:bg-[#10382D] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4 text-[#C47750]" />
          <span>New Collection</span>
        </button>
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

      {/* Grid of collections */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {collections.map((col) => (
          <div
            key={col.id}
            className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="relative aspect-[16/9] bg-[#FAF8F3] overflow-hidden">
                <Image
                  src={col.image_url || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1200&q=80'}
                  alt={col.title}
                  fill
                  sizes="350px"
                  className="object-cover object-center"
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 bg-black/70 text-white text-[10px] uppercase font-bold rounded">
                  Order #{col.display_order}
                </span>
                <span
                  className={`absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                    col.is_published ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-100 text-zinc-700'
                  }`}
                >
                  {col.is_published ? 'Published' : 'Draft'}
                </span>
              </div>

              <div className="p-4 space-y-1">
                <h3 className="font-serif text-lg font-medium text-[#0F172A]">{col.title}</h3>
                <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                  {col.description || 'No description entered.'}
                </p>
                <p className="font-mono text-[11px] text-[#64748B] pt-1">/collection/{col.slug}</p>
              </div>
            </div>

            <div className="p-4 border-t border-[#E2E8F0] bg-[#F8F9FA]/60 flex items-center justify-between">
              <a
                href={getStorefrontUrl(`/collection/${col.slug}`)}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-[#174C3C] hover:underline flex items-center gap-1 font-medium"
              >
                <span>Storefront</span>
                <ExternalLink className="w-3 h-3" />
              </a>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(col)}
                  className="p-1.5 text-[#64748B] hover:text-[#174C3C]"
                  title="Edit Collection"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(col)}
                  className="p-1.5 text-[#64748B] hover:text-red-700"
                  title="Delete Collection"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <h3 className="font-serif text-lg font-medium text-[#0F172A]">
                {editingCol ? `Edit: ${editingCol.title}` : 'Create Collection'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-[#64748B] hover:text-[#0F172A]"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#475569] font-semibold mb-1">Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Best of Assam"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">Slug</label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">Display Order</label>
                  <input
                    type="number"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#475569] font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  placeholder="Editorial overview of this curated collection"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                />
              </div>

              <SingleImageUpload
                label="Collection Cover Image"
                folder="collections"
                value={imageUrl}
                onChange={setImageUrl}
                emptyPrompt="Click to upload or drag & drop collection cover"
              />

              <label className="flex items-center gap-2 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="rounded text-[#174C3C]"
                />
                <span>Publish on Storefront & Homepage</span>
              </label>

              {saveError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{saveError}</span>
                </div>
              )}

              <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-white border border-[#CBD5E1] rounded-lg text-[#475569] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-[#174C3C] hover:bg-[#10382D] text-white rounded-lg font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {saving ? 'Saving...' : 'Save Collection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
