'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Search,
  Filter,
  Download,
  Edit2,
  Trash2,
  Copy,
  Eye,
  Archive,
  CheckCircle,
  AlertCircle,
  Layers,
  ArrowUpDown,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Product, Category } from '@/lib/supabase/types';
import { getStorefrontUrl } from '@/lib/storefront-url';

export default function AdminProductsPage() {
  const router = useRouter();
  const supabase = createClient();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');

  // Selected items for bulk operations
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [notification, setNotification] = useState<{ text: string; isError?: boolean } | null>(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        supabase
          .from('products')
          .select('*, category:categories!products_category_id_fkey(*), images:product_images(*)')
          .order('created_at', { ascending: false }),
        supabase.from('categories').select('*').order('name'),
      ]);

      if (prodRes.data) setProducts(prodRes.data as Product[]);
      if (catRes.data) setCategories(catRes.data as Category[]);
    } catch (err: any) {
      console.error('Error loading products', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Filter products
  const filteredProducts = products.filter((p) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.material?.toLowerCase().includes(q) ||
        p.origin?.toLowerCase().includes(q);
      if (!match) return false;
    }

    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (categoryFilter !== 'all' && p.category_id !== categoryFilter) return false;

    if (stockFilter === 'out_of_stock') {
      if (!p.track_inventory || p.stock_quantity > 0) return false;
    } else if (stockFilter === 'low_stock') {
      if (!p.track_inventory || p.stock_quantity <= 0 || p.stock_quantity > (p.low_stock_threshold || 3))
        return false;
    }

    return true;
  });

  // Action: Duplicate Product
  const handleDuplicate = async (p: Product) => {
    try {
      const newSku = `${p.sku}-COPY-${Math.floor(100 + Math.random() * 900)}`;
      const newSlug = `${p.slug}-copy-${Math.floor(100 + Math.random() * 900)}`;
      const { data, error } = await supabase
        .from('products')
        .insert({
          name: `${p.name} (Copy)`,
          slug: newSlug,
          sku: newSku,
          category_id: p.category_id,
          short_description: p.short_description,
          description: p.description,
          price: p.price,
          compare_at_price: p.compare_at_price,
          cost_price: p.cost_price,
          stock_quantity: p.stock_quantity,
          status: 'draft',
          material: p.material,
          origin: p.origin,
          dimensions: p.dimensions,
          care_instructions: p.care_instructions,
          is_food: p.is_food,
          ingredients: p.ingredients,
          net_quantity: p.net_quantity,
          shelf_life: p.shelf_life,
        })
        .select()
        .single();

      if (error) throw error;

      setNotification({ text: `Duplicated "${p.name}" as draft (${newSku})` });
      fetchProducts();
    } catch (err: any) {
      setNotification({ text: err.message, isError: true });
    }
  };

  // Action: Delete / Archive
  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${name}"?`)) return;

    try {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      setNotification({ text: `Product "${name}" deleted.` });
      fetchProducts();
    } catch (err: any) {
      setNotification({ text: err.message, isError: true });
    }
  };

  // Bulk Publication Update
  const handleBulkStatus = async (newStatus: 'published' | 'draft' | 'archived') => {
    if (selectedIds.length === 0) return;
    try {
      const { error } = await supabase
        .from('products')
        .update({ status: newStatus })
        .in('id', selectedIds);
      if (error) throw error;
      setNotification({ text: `Updated ${selectedIds.length} products to ${newStatus}.` });
      setSelectedIds([]);
      fetchProducts();
    } catch (err: any) {
      setNotification({ text: err.message, isError: true });
    }
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = ['Name', 'SKU', 'Category', 'Price', 'Compare Price', 'Stock', 'Status', 'Origin', 'Material'];
    const rows = filteredProducts.map((p) => [
      `"${p.name.replace(/"/g, '""')}"`,
      p.sku,
      `"${p.category?.name || ''}"`,
      p.price,
      p.compare_at_price || '',
      p.stock_quantity,
      p.status,
      `"${p.origin || ''}"`,
      `"${p.material || ''}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `zipal_products_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#0F172A]">
            Catalog & Products
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Manage your single-seller inventory, pricing, authenticity specs, and imagery.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-white border border-[#E2E8F0] text-xs font-semibold rounded-lg text-[#0F172A] hover:bg-[#F8F9FA] flex items-center gap-1.5 shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-[#64748B]" />
            <span>Export CSV</span>
          </button>

          <Link
            href="/products/new"
            className="px-4 py-2 bg-[#174C3C] hover:bg-[#10382D] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4 text-[#C47750]" />
            <span>Add New Product</span>
          </Link>
        </div>
      </div>

      {notification && (
        <div
          className={`p-3 text-xs flex items-center justify-between rounded-lg ${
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

      {/* Filter and Search Bar */}
      <div className="bg-white border border-[#E2E8F0] p-4 rounded-xl shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search by title, SKU, origin, material..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#F8F9FA] border border-[#E2E8F0] rounded-lg py-2 pl-9 pr-3 text-xs text-[#0F172A] focus:outline-none focus:border-[#174C3C]"
          />
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto text-xs">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#F8F9FA] border border-[#E2E8F0] rounded-lg py-2 px-3 text-[#0F172A] focus:outline-none focus:border-[#174C3C]"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-[#F8F9FA] border border-[#E2E8F0] rounded-lg py-2 px-3 text-[#0F172A] focus:outline-none focus:border-[#174C3C]"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Stock Filter */}
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="bg-[#F8F9FA] border border-[#E2E8F0] rounded-lg py-2 px-3 text-[#0F172A] focus:outline-none focus:border-[#174C3C]"
          >
            <option value="all">All Inventory</option>
            <option value="low_stock">Low Stock (≤ 3)</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Bulk Operations Toolbar */}
      {selectedIds.length > 0 && (
        <div className="p-3 bg-[#10382D] text-white rounded-lg flex items-center justify-between text-xs shadow-md">
          <span className="font-semibold">
            {selectedIds.length} products selected
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleBulkStatus('published')}
              className="px-3 py-1 bg-[#174C3C] text-white rounded hover:bg-emerald-700"
            >
              Publish Selected
            </button>
            <button
              type="button"
              onClick={() => handleBulkStatus('draft')}
              className="px-3 py-1 bg-white/10 text-white rounded hover:bg-white/20"
            >
              Set Draft
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-white/60 hover:text-white px-2"
            >
              Deselect
            </button>
          </div>
        </div>
      )}

      {/* Products Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#64748B]">Loading products catalog...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#64748B]">
            <Layers className="w-8 h-8 mx-auto text-[#CBD5E1] mb-2" />
            <p className="font-medium text-[#0F172A]">No products found</p>
            <p className="mt-1">Try clearing filters or click &apos;Add New Product&apos; to create one.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F9FA] border-b border-[#E2E8F0] text-[#64748B] uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-3.5 pl-5 w-8">
                    <input
                      type="checkbox"
                      checked={selectedIds.length === filteredProducts.length}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedIds(filteredProducts.map((p) => p.id));
                        else setSelectedIds([]);
                      }}
                      className="rounded"
                    />
                  </th>
                  <th className="p-3.5">Product</th>
                  <th className="p-3.5">SKU</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Price</th>
                  <th className="p-3.5">Stock</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredProducts.map((p) => {
                  const isChecked = selectedIds.includes(p.id);
                  const thumb =
                    p.images?.find((img) => img.is_primary)?.image_url ||
                    p.images?.[0]?.image_url ||
                    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=400&q=80';

                  const isOut = p.track_inventory && p.stock_quantity <= 0;
                  const isLow = p.track_inventory && p.stock_quantity > 0 && p.stock_quantity <= (p.low_stock_threshold || 3);

                  return (
                    <tr
                      key={p.id}
                      className={`hover:bg-[#F8F9FA]/80 transition-colors ${
                        isChecked ? 'bg-emerald-50/40' : ''
                      }`}
                    >
                      <td className="p-3.5 pl-5">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) setSelectedIds([...selectedIds, p.id]);
                            else setSelectedIds(selectedIds.filter((id) => id !== p.id));
                          }}
                          className="rounded"
                        />
                      </td>

                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative w-12 h-14 bg-[#FAF8F3] shrink-0 border border-[#E2E8F0] rounded overflow-hidden">
                            <Image
                              src={thumb}
                              alt={p.name}
                              fill
                              sizes="48px"
                              className="object-cover object-center"
                            />
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/products/${p.id}`}
                              className="font-medium text-[#0F172A] hover:text-[#174C3C] block truncate max-w-xs"
                            >
                              {p.name}
                            </Link>
                            <span className="text-[11px] text-[#64748B] block truncate">
                              {p.origin || 'Assam'} &bull; {p.material || 'Artisanal'}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="p-3.5 font-mono text-[11px] text-[#475569]">
                        {p.sku}
                      </td>

                      <td className="p-3.5 text-[#0F172A]">
                        {p.category?.name || 'Uncategorized'}
                      </td>

                      <td className="p-3.5 font-semibold text-[#0F172A]">
                        ₹{Number(p.price).toLocaleString('en-IN')}
                        {p.compare_at_price && p.compare_at_price > p.price && (
                          <span className="block text-[10px] text-[#64748B] line-through font-normal">
                            ₹{Number(p.compare_at_price).toLocaleString('en-IN')}
                          </span>
                        )}
                      </td>

                      <td className="p-3.5">
                        {isOut ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-800">
                            Out of Stock (0)
                          </span>
                        ) : isLow ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                            Low ({p.stock_quantity})
                          </span>
                        ) : (
                          <span className="text-[#0F172A] font-medium">
                            {p.stock_quantity}
                          </span>
                        )}
                      </td>

                      <td className="p-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                            p.status === 'published'
                              ? 'bg-emerald-100 text-emerald-800'
                              : p.status === 'draft'
                              ? 'bg-zinc-100 text-zinc-700'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>

                      <td className="p-3.5 pr-5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <a
                            href={getStorefrontUrl(`/product/${p.slug}`)}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 text-[#64748B] hover:text-[#0F172A]"
                            title="Preview on storefront"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </a>

                          <Link
                            href={`/products/${p.id}`}
                            className="p-1.5 text-[#64748B] hover:text-[#174C3C]"
                            title="Edit Product"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleDuplicate(p)}
                            className="p-1.5 text-[#64748B] hover:text-[#0F172A]"
                            title="Duplicate as draft"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(p.id, p.name)}
                            className="p-1.5 text-[#64748B] hover:text-red-700"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
