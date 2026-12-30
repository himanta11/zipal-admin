'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  Boxes,
  Search,
  Filter,
  Plus,
  Minus,
  History,
  AlertTriangle,
  CheckCircle,
  Save,
  ArrowRight,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Product, InventoryMovement } from '@/lib/supabase/types';

export default function AdminInventoryPage() {
  const supabase = createClient();
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter
  const [filterType, setFilterType] = useState<'all' | 'low' | 'out'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Stock Adjustment Modal
  const [adjustingProduct, setAdjustingProduct] = useState<Product | null>(null);
  const [adjustmentQty, setAdjustmentQty] = useState<number>(0);
  const [adjustmentReason, setAdjustmentReason] = useState<string>('Restock from Guwahati workshop');
  const [savingAdjustment, setSavingAdjustment] = useState(false);

  // Movement Log Drawer / View
  const [showHistory, setShowHistory] = useState(false);
  const [notification, setNotification] = useState<{ text: string; isError?: boolean } | null>(null);

  const fetchInventoryData = async () => {
    setLoading(true);
    try {
      const [prodRes, movRes] = await Promise.all([
        supabase
          .from('products')
          .select('*, images:product_images(*)')
          .order('name', { ascending: true }),
        supabase
          .from('inventory_movements')
          .select('*, product:products(name, sku)')
          .order('created_at', { ascending: false })
          .limit(20),
      ]);

      if (prodRes.data) setProducts(prodRes.data as Product[]);
      if (movRes.data) setMovements(movRes.data as any);
    } catch (err: any) {
      console.error('Error fetching inventory:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventoryData();
  }, []);

  const filteredProducts = products.filter((p) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (!p.name.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) return false;
    }
    if (filterType === 'low') {
      return p.track_inventory && p.stock_quantity > 0 && p.stock_quantity <= (p.low_stock_threshold || 3);
    }
    if (filterType === 'out') {
      return p.track_inventory && p.stock_quantity <= 0;
    }
    return true;
  });

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingProduct || adjustmentQty === 0) return;

    setSavingAdjustment(true);
    try {
      const newStock = Math.max(0, adjustingProduct.stock_quantity + adjustmentQty);

      // 1. Update product stock
      const { error: prodErr } = await supabase
        .from('products')
        .update({ stock_quantity: newStock })
        .eq('id', adjustingProduct.id);

      if (prodErr) throw prodErr;

      // 2. Insert inventory movement record
      const { error: movErr } = await supabase.from('inventory_movements').insert({
        product_id: adjustingProduct.id,
        quantity_change: adjustmentQty,
        previous_stock: adjustingProduct.stock_quantity,
        new_stock: newStock,
        reason: adjustmentReason.trim() || 'Manual stock update',
      });

      if (movErr) throw movErr;

      // 3. Log activity
      await supabase.from('activity_logs').insert({
        action: 'INVENTORY_ADJUSTED',
        details: {
          product: adjustingProduct.name,
          sku: adjustingProduct.sku,
          change: adjustmentQty,
          new_stock: newStock,
          reason: adjustmentReason,
        },
      });

      setNotification({
        text: `Stock for "${adjustingProduct.name}" updated to ${newStock} units.`,
      });

      setAdjustingProduct(null);
      setAdjustmentQty(0);
      fetchInventoryData();
    } catch (err: any) {
      setNotification({ text: err.message, isError: true });
    } finally {
      setSavingAdjustment(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#0F172A]">
            Inventory & Stock Audit
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Real-time workshop reserves, stock adjustment audit logs, and low inventory warnings.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowHistory(!showHistory)}
          className="px-4 py-2 bg-white border border-[#E2E8F0] text-xs font-semibold rounded-lg text-[#0F172A] hover:bg-[#F8F9FA] flex items-center gap-1.5 shadow-xs"
        >
          <History className="w-3.5 h-3.5 text-[#C47750]" />
          <span>{showHistory ? 'Hide Audit Log' : 'View Stock Movements Log'}</span>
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

      {/* Movement History Drawer (If toggled) */}
      {showHistory && (
        <div className="bg-[#0C2B22] text-white border border-[#174C3C] p-6 rounded-xl shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-[#174C3C]/60 pb-3">
            <h3 className="font-serif text-base text-white font-medium flex items-center gap-2">
              <History className="w-4 h-4 text-[#C47750]" />
              <span>Recent Inventory Movement Log</span>
            </h3>
            <span className="text-[11px] text-white/60">Last 20 events recorded</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-white/60 uppercase text-[10px] border-b border-[#174C3C]/40">
                <tr>
                  <th className="p-2">Date</th>
                  <th className="p-2">Product</th>
                  <th className="p-2">Change</th>
                  <th className="p-2">Stock Level</th>
                  <th className="p-2">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#174C3C]/30">
                {movements.map((mov) => (
                  <tr key={mov.id}>
                    <td className="p-2 text-white/70 font-mono text-[11px]">
                      {new Date(mov.created_at).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="p-2 font-medium text-white">{mov.product?.name || 'Item'}</td>
                    <td className="p-2">
                      <span
                        className={`font-bold font-mono px-2 py-0.5 rounded text-[11px] ${
                          mov.quantity_change > 0 ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'
                        }`}
                      >
                        {mov.quantity_change > 0 ? `+${mov.quantity_change}` : mov.quantity_change}
                      </span>
                    </td>
                    <td className="p-2 font-mono text-white/90">
                      {mov.previous_stock} &rarr; <strong>{mov.new_stock}</strong>
                    </td>
                    <td className="p-2 text-white/80">{mov.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setFilterType('all')}
          className={`px-3 py-1.5 rounded-lg border transition-colors ${
            filterType === 'all'
              ? 'bg-[#174C3C] text-white border-[#174C3C]'
              : 'bg-white border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          All Items ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setFilterType('low')}
          className={`px-3 py-1.5 rounded-lg border transition-colors ${
            filterType === 'low'
              ? 'bg-amber-600 text-white border-amber-600'
              : 'bg-white border-[#E2E8F0] text-amber-700 hover:bg-amber-50'
          }`}
        >
          Low Stock Warning
        </button>
        <button
          type="button"
          onClick={() => setFilterType('out')}
          className={`px-3 py-1.5 rounded-lg border transition-colors ${
            filterType === 'out'
              ? 'bg-red-600 text-white border-red-600'
              : 'bg-white border-[#E2E8F0] text-red-700 hover:bg-red-50'
          }`}
        >
          Out of Stock
        </button>
      </div>

      {/* Inventory Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-xs overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8F9FA] border-b border-[#E2E8F0] text-[#64748B] uppercase tracking-wider text-[10px]">
            <tr>
              <th className="p-3.5 pl-5">Product</th>
              <th className="p-3.5">SKU</th>
              <th className="p-3.5">Available Stock</th>
              <th className="p-3.5">Threshold</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 pr-5 text-right">Quick Stock Adjustment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {filteredProducts.map((p) => {
              const isOut = p.track_inventory && p.stock_quantity <= 0;
              const isLow = p.track_inventory && p.stock_quantity > 0 && p.stock_quantity <= (p.low_stock_threshold || 3);
              const thumb = p.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=400&q=80';

              return (
                <tr key={p.id} className="hover:bg-[#F8F9FA]/80 transition-colors">
                  <td className="p-3.5 pl-5">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-12 bg-[#FAF8F3] shrink-0 border border-[#E2E8F0] rounded overflow-hidden">
                        <Image
                          src={thumb}
                          alt={p.name}
                          fill
                          sizes="40px"
                          className="object-cover object-center"
                        />
                      </div>
                      <span className="font-medium text-[#0F172A]">{p.name}</span>
                    </div>
                  </td>

                  <td className="p-3.5 font-mono text-[11px] text-[#475569]">{p.sku}</td>

                  <td className="p-3.5 font-bold font-mono text-sm text-[#0F172A]">
                    {p.stock_quantity}
                  </td>

                  <td className="p-3.5 text-[#64748B]">{p.low_stock_threshold || 3}</td>

                  <td className="p-3.5">
                    {isOut ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-800">
                        Out of Stock
                      </span>
                    ) : isLow ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                        Low Stock
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        Healthy
                      </span>
                    )}
                  </td>

                  <td className="p-3.5 pr-5 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setAdjustingProduct(p);
                        setAdjustmentQty(0);
                        setAdjustmentReason('Restocked from Guwahati artisan center');
                      }}
                      className="px-3 py-1 bg-[#FAF8F3] border border-[#E8E5DD] hover:border-[#174C3C] text-[#10382D] text-xs font-semibold rounded"
                    >
                      Adjust Stock
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Adjust Modal */}
      {adjustingProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-xl shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <h3 className="font-serif text-base font-semibold text-[#0F172A]">
                Adjust Inventory: {adjustingProduct.name}
              </h3>
              <button
                type="button"
                onClick={() => setAdjustingProduct(null)}
                className="text-[#64748B] hover:text-[#0F172A]"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAdjustSubmit} className="space-y-4">
              <div className="p-3 bg-[#FAF8F3] border border-[#E8E5DD] rounded-lg">
                <span className="text-[#64748B] block">Current Available:</span>
                <span className="font-bold text-lg text-[#10382D]">
                  {adjustingProduct.stock_quantity} units
                </span>
              </div>

              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Quantity Adjustment (+ or -)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    required
                    placeholder="+5 or -2"
                    value={adjustmentQty}
                    onChange={(e) => setAdjustmentQty(Number(e.target.value))}
                    className="flex-1 p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg font-mono font-bold text-[#0F172A]"
                  />
                  <span className="text-xs text-[#64748B]">
                    New Total: {Math.max(0, adjustingProduct.stock_quantity + adjustmentQty)}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Reason for Adjustment (Audit Record) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Fresh shipment arrived from Sualkuchi looms"
                  value={adjustmentReason}
                  onChange={(e) => setAdjustmentReason(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                />
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAdjustingProduct(null)}
                  className="px-4 py-2 bg-white border border-[#CBD5E1] rounded-lg text-[#475569]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingAdjustment || adjustmentQty === 0}
                  className="px-5 py-2 bg-[#174C3C] text-white rounded-lg font-semibold uppercase tracking-wider disabled:opacity-40"
                >
                  {savingAdjustment ? 'Recording...' : 'Commit Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
