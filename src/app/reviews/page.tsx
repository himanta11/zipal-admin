'use client';

import React, { useState, useEffect } from 'react';
import { Star, CheckCircle, Trash2, Eye, EyeOff, MessageSquare } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Review, Product } from '@/lib/supabase/types';

export default function AdminReviewsPage() {
  const supabase = createClient();
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<{ text: string; isError?: boolean } | null>(null);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*, product:products(name, slug)')
        .order('created_at', { ascending: false });

      if (data) setReviews(data);
    } catch (err: any) {
      console.error('Error fetching reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const toggleApproval = async (review: any) => {
    try {
      const newStatus = !review.is_approved;
      const { error } = await supabase
        .from('reviews')
        .update({ is_approved: newStatus })
        .eq('id', review.id);

      if (error) throw error;
      setNotification({
        text: `Review marked as ${newStatus ? 'Approved' : 'Hidden'}.`,
      });
      fetchReviews();
    } catch (err: any) {
      setNotification({ text: err.message, isError: true });
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this review permanently?')) return;
    try {
      const { error } = await supabase.from('reviews').delete().eq('id', id);
      if (error) throw error;
      setNotification({ text: 'Review deleted.' });
      fetchReviews();
    } catch (err: any) {
      setNotification({ text: err.message, isError: true });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-6 border-b border-[#E2E8F0]">
        <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#0F172A]">
          Client Reviews & Testimonials
        </h1>
        <p className="text-xs text-[#64748B] mt-1">
          Moderate authentic feedback submitted by patrons on product pages.
        </p>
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

      {/* Reviews Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#64748B]">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#64748B]">
            <MessageSquare className="w-8 h-8 mx-auto text-[#CBD5E1] mb-2" />
            <p className="font-medium text-[#0F172A]">No client reviews submitted yet</p>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F9FA] border-b border-[#E2E8F0] text-[#64748B] uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3.5 pl-5">Date</th>
                <th className="p-3.5">Author</th>
                <th className="p-3.5">Product</th>
                <th className="p-3.5">Rating</th>
                <th className="p-3.5">Review Content</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {reviews.map((rev) => (
                <tr key={rev.id} className="hover:bg-[#F8F9FA]/80 transition-colors">
                  <td className="p-3.5 pl-5 text-[#64748B]">
                    {new Date(rev.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </td>
                  <td className="p-3.5 font-medium text-[#0F172A]">
                    {rev.customer_name}
                  </td>
                  <td className="p-3.5 text-[#10382D] font-medium">
                    {rev.product?.name || 'Item'}
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center text-[#C47750]">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-current" />
                      ))}
                    </div>
                  </td>
                  <td className="p-3.5 max-w-sm truncate text-[#475569]">
                    {rev.comment}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        rev.is_approved
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      {rev.is_approved ? 'Approved' : 'Hidden'}
                    </span>
                  </td>
                  <td className="p-3.5 pr-5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => toggleApproval(rev)}
                        className="p-1.5 text-[#64748B] hover:text-[#174C3C]"
                        title={rev.is_approved ? 'Hide from store' : 'Approve for store'}
                      >
                        {rev.is_approved ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(rev.id)}
                        className="p-1.5 text-[#64748B] hover:text-red-700"
                        title="Delete review"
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
    </div>
  );
}
