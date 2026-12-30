'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Percent, Tag, Trash2, Edit2, CheckCircle, AlertCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Coupon } from '@/lib/supabase/types';

export default function AdminCouponsPage() {
  const supabase = createClient();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);

  // Form
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState<number | string>(10);
  const [minOrderValue, setMinOrderValue] = useState<number | string>(999);
  const [maxDiscount, setMaxDiscount] = useState<number | string>(500);
  const [usageLimit, setUsageLimit] = useState<number | string>(100);
  const [isActive, setIsActive] = useState(true);

  const [notification, setNotification] = useState<{ text: string; isError?: boolean } | null>(null);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .order('created_at', { ascending: false });
      if (data) setCoupons(data as Coupon[]);
    } catch (err: any) {
      console.error('Error fetching coupons', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const openCreateModal = () => {
    setEditingCoupon(null);
    setCode('');
    setDiscountType('percentage');
    setDiscountValue(10);
    setMinOrderValue(999);
    setMaxDiscount(500);
    setUsageLimit(100);
    setIsActive(true);
    setIsModalOpen(true);
  };

  const openEditModal = (c: Coupon) => {
    setEditingCoupon(c);
    setCode(c.code);
    setDiscountType(c.discount_type);
    setDiscountValue(c.discount_value);
    setMinOrderValue(c.min_order_value);
    setMaxDiscount(c.max_discount_amount || '');
    setUsageLimit(c.usage_limit || '');
    setIsActive(c.is_active);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    try {
      const payload = {
        code: code.trim().toUpperCase(),
        discount_type: discountType,
        discount_value: Number(discountValue),
        min_order_value: Number(minOrderValue || 0),
        max_discount_amount: maxDiscount ? Number(maxDiscount) : null,
        usage_limit: usageLimit ? Number(usageLimit) : null,
        is_active: isActive,
      };

      if (editingCoupon) {
        const { error } = await supabase.from('coupons').update(payload).eq('id', editingCoupon.id);
        if (error) throw error;
        setNotification({ text: `Coupon ${payload.code} updated.` });
      } else {
        const { error } = await supabase.from('coupons').insert(payload);
        if (error) throw error;
        setNotification({ text: `Coupon ${payload.code} created.` });
      }

      setIsModalOpen(false);
      fetchCoupons();
    } catch (err: any) {
      setNotification({ text: err.message, isError: true });
    }
  };

  const handleDelete = async (c: Coupon) => {
    if (!window.confirm(`Delete coupon "${c.code}"?`)) return;
    try {
      const { error } = await supabase.from('coupons').delete().eq('id', c.id);
      if (error) throw error;
      setNotification({ text: `Coupon ${c.code} deleted.` });
      fetchCoupons();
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
            Promotional Coupons & Vouchers
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Configure percentage or fixed-value discounts, usage restrictions, and minimum thresholds.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-4 py-2 bg-[#174C3C] hover:bg-[#10382D] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4 text-[#C47750]" />
          <span>Create Coupon</span>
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

      {/* Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#64748B]">Loading coupons...</div>
        ) : coupons.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#64748B]">
            <Tag className="w-8 h-8 mx-auto text-[#CBD5E1] mb-2" />
            <p className="font-medium text-[#0F172A]">No promotional vouchers created</p>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F9FA] border-b border-[#E2E8F0] text-[#64748B] uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3.5 pl-5">Code</th>
                <th className="p-3.5">Type & Benefit</th>
                <th className="p-3.5">Min Order</th>
                <th className="p-3.5">Max Cap</th>
                <th className="p-3.5">Usage</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {coupons.map((c) => (
                <tr key={c.id} className="hover:bg-[#F8F9FA]/80 transition-colors">
                  <td className="p-3.5 pl-5 font-mono font-bold text-[#10382D]">
                    {c.code}
                  </td>
                  <td className="p-3.5 font-medium text-[#0F172A]">
                    {c.discount_type === 'percentage'
                      ? `${c.discount_value}% Discount`
                      : `Flat ₹${c.discount_value} OFF`}
                  </td>
                  <td className="p-3.5 text-[#64748B]">₹{c.min_order_value}</td>
                  <td className="p-3.5 text-[#64748B]">
                    {c.max_discount_amount ? `₹${c.max_discount_amount}` : 'No cap'}
                  </td>
                  <td className="p-3.5 text-[#64748B]">
                    {c.used_count || 0} / {c.usage_limit || '∞'}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        c.is_active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      {c.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-3.5 pr-5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(c)}
                        className="p-1.5 text-[#64748B] hover:text-[#174C3C]"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c)}
                        className="p-1.5 text-[#64748B] hover:text-red-700"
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

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-xl shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <h3 className="font-serif text-base font-semibold text-[#0F172A]">
                {editingCoupon ? `Edit Coupon: ${editingCoupon.code}` : 'Create New Voucher'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-[#64748B] hover:text-[#0F172A]"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block text-[#475569] font-semibold mb-1">Coupon Code *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. FESTIVE15"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg uppercase font-mono font-bold text-[#0F172A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">Discount Type</label>
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as any)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed INR (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">Discount Value *</label>
                  <input
                    type="number"
                    required
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg font-bold text-[#0F172A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">Min Order Value (₹)</label>
                  <input
                    type="number"
                    value={minOrderValue}
                    onChange={(e) => setMinOrderValue(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">Max Discount Cap (₹)</label>
                  <input
                    type="number"
                    placeholder="Optional"
                    value={maxDiscount}
                    onChange={(e) => setMaxDiscount(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#475569] font-semibold mb-1">Usage Limit</label>
                <input
                  type="number"
                  placeholder="e.g. 50"
                  value={usageLimit}
                  onChange={(e) => setUsageLimit(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded text-[#174C3C]"
                />
                <span>Active for Checkout</span>
              </label>

              <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-white border border-[#CBD5E1] rounded-lg text-[#475569]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#174C3C] text-white rounded-lg font-semibold uppercase tracking-wider"
                >
                  Save Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
