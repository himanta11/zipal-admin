'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  Plus,
  Layers,
  Edit2,
  Trash2,
  Save,
  CheckCircle,
  AlertCircle,
  ArrowUpDown,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Category } from '@/lib/supabase/types';
import { SingleImageUpload } from '@/components/admin/SingleImageUpload';
import { runAdminMutation } from '@/lib/admin-save';

export default function AdminCategoriesPage() {
  const supabase = createClient();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit / Create modal or drawer state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [displayOrder, setDisplayOrder] = useState<number | string>(0);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ text: string; isError?: boolean } | null>(null);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const timeoutFallback = new Promise<{ data: Category[] | null }>((resolve) =>
        setTimeout(() => resolve({ data: null }), 8000)
      );
      const queryPromise = supabase
        .from('categories')
        .select('*')
        .order('display_order', { ascending: true });
      const res = await Promise.race([queryPromise, timeoutFallback]);
      if (res?.data) setCategories(res.data as Category[]);
    } catch (err) {
      console.warn('Categories fetch skipped:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreateModal = () => {
    setEditingCategory(null);
    setName('');
    setSlug('');
    setDescription('');
    setImageUrl('');
    setDisplayOrder(categories.length + 1);
    setIsFeatured(false);
    setIsPublished(true);
    setSaveError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || '');
    setImageUrl(cat.image_url || '');
    setDisplayOrder(cat.display_order);
    setIsFeatured(cat.is_featured);
    setIsPublished(cat.is_published);
    setSaveError(null);
    setIsModalOpen(true);
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (!editingCategory) {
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
    if (!name.trim()) {
      setSaveError('Category name is required.');
      return;
    }

    setSaving(true);
    setSaveError(null);

    try {
      const generatedSlug =
        slug.trim() ||
        name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '');

      const payload = {
        name: name.trim(),
        slug: generatedSlug,
        description: description.trim() || null,
        image_url: imageUrl.trim() || null,
        display_order: Number(displayOrder || 0),
        is_featured: isFeatured,
        is_published: isPublished,
        updated_at: new Date().toISOString(),
      };

      if (editingCategory) {
        await runAdminMutation(
          supabase.from('categories').update(payload).eq('id', editingCategory.id)
        );
        setNotification({ text: `Category "${payload.name}" updated successfully.` });
      } else {
        await runAdminMutation(supabase.from('categories').insert(payload));
        setNotification({ text: `Category "${payload.name}" created successfully.` });
      }

      setIsModalOpen(false);
      fetchCategories();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save category.';
      setSaveError(message);
      setNotification({ text: message, isError: true });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: Category) => {
    if (!window.confirm(`Delete category "${cat.name}"? Products in this category will become unassigned.`)) {
      return;
    }

    try {
      const { error } = await supabase.from('categories').delete().eq('id', cat.id);
      if (error) throw error;
      setNotification({ text: `Category "${cat.name}" deleted.` });
      fetchCategories();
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
            Categories & Craft Classification
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Organize products by traditional Assam textiles, cane decor, bell-metal, and spices.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-4 py-2 bg-[#174C3C] hover:bg-[#10382D] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4 text-[#C47750]" />
          <span>Add New Category</span>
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
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="font-bold text-sm"
          >
            &times;
          </button>
        </div>
      )}

      {/* Categories Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#64748B]">Loading categories...</div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F9FA] border-b border-[#E2E8F0] text-[#64748B] uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3.5 pl-5">Order</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Slug</th>
                <th className="p-3.5">Description</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-[#F8F9FA]/80 transition-colors">
                  <td className="p-3.5 pl-5 font-mono text-[11px] text-[#64748B]">
                    #{cat.display_order}
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-12 bg-[#FAF8F3] shrink-0 border border-[#E2E8F0] rounded overflow-hidden">
                        <Image
                          src={cat.image_url || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=400&q=80'}
                          alt={cat.name}
                          fill
                          sizes="40px"
                          className="object-cover object-center"
                        />
                      </div>
                      <span className="font-medium text-[#0F172A]">{cat.name}</span>
                    </div>
                  </td>
                  <td className="p-3.5 font-mono text-[11px] text-[#64748B]">
                    /{cat.slug}
                  </td>
                  <td className="p-3.5 text-[#64748B] max-w-xs truncate">
                    {cat.description || '—'}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                        cat.is_published
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      {cat.is_published ? 'Visible' : 'Hidden'}
                    </span>
                  </td>
                  <td className="p-3.5 pr-5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(cat)}
                        className="p-1.5 text-[#64748B] hover:text-[#174C3C]"
                        title="Edit Category"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(cat)}
                        className="p-1.5 text-[#64748B] hover:text-red-700"
                        title="Delete Category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <h3 className="font-serif text-lg font-medium text-[#0F172A]">
                {editingCategory ? `Edit Category: ${editingCategory.name}` : 'New Category'}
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
                <label className="block text-[#475569] font-semibold mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Traditional Bell Metal"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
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
                <input
                  type="text"
                  placeholder="Short line shown on cards and listings"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                />
              </div>

              <SingleImageUpload
                label="Category Banner Image"
                folder="categories"
                value={imageUrl}
                onChange={setImageUrl}
                emptyPrompt="Click to upload or drag & drop category banner"
              />

              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="rounded text-[#174C3C]"
                  />
                  <span>Publish on Storefront</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="rounded text-[#174C3C]"
                  />
                  <span>Feature on Homepage</span>
                </label>
              </div>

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
                  {saving ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
