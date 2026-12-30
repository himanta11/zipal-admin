'use client';

import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  Download,
  Calendar,
  CreditCard,
  Package,
  Layers,
  Percent,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Order, Product, Category, Coupon } from '@/lib/supabase/types';

export default function AdminAnalyticsPage() {
  const supabase = createClient();
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const [ordRes, prodRes, coupRes] = await Promise.all([
          supabase.from('orders').select('*, items:order_items(*)').order('created_at', { ascending: false }),
          supabase.from('products').select('*'),
          supabase.from('coupons').select('*'),
        ]);

        if (ordRes.data) setOrders(ordRes.data as Order[]);
        if (prodRes.data) setProducts(prodRes.data as Product[]);
        if (coupRes.data) setCoupons(coupRes.data as Coupon[]);
      } catch (err) {
        console.error('Error fetching analytics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  // Financial aggregates
  const grossSales = orders.reduce((sum, o) => sum + Number(o.subtotal), 0);
  const totalDiscounts = orders.reduce((sum, o) => sum + Number(o.discount_amount), 0);
  const totalShipping = orders.reduce((sum, o) => sum + Number(o.shipping_fee), 0);
  const netCollected = orders
    .filter((o) => o.payment_status === 'paid' || o.payment_method === 'test_mode')
    .reduce((sum, o) => sum + Number(o.total_amount), 0);

  // Export Analytics CSV
  const handleExportCSV = () => {
    const headers = ['Metric', 'Value'];
    const rows = [
      ['Total Orders', orders.length],
      ['Gross Merchandise Value (INR)', grossSales],
      ['Total Discounts Issued (INR)', totalDiscounts],
      ['Shipping Collected (INR)', totalShipping],
      ['Net Settled Payments (INR)', netCollected],
      ['Total Active Products', products.length],
      ['Total Coupons', coupons.length],
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `zipal_analytics_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#0F172A]">
            Financial & Sales Analytics
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Reconciled revenue, discount utilization, and product performance from Supabase PostgreSQL.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="px-3.5 py-2 bg-white border border-[#E2E8F0] text-xs font-semibold rounded-lg text-[#0F172A] hover:bg-[#F8F9FA] flex items-center gap-1.5 shadow-xs"
        >
          <Download className="w-3.5 h-3.5 text-[#64748B]" />
          <span>Export Reconciliation CSV</span>
        </button>
      </div>

      {/* Financial Breakdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-[#E2E8F0] p-5 rounded-xl shadow-xs">
          <span className="text-xs text-[#64748B] block font-medium">Gross Merchandise (GMV)</span>
          <span className="text-2xl font-bold text-[#0F172A] block mt-1">
            ₹{grossSales.toLocaleString('en-IN')}
          </span>
          <p className="text-[11px] text-[#64748B] mt-1">Pre-discount order value</p>
        </div>

        <div className="bg-white border border-[#E2E8F0] p-5 rounded-xl shadow-xs">
          <span className="text-xs text-[#64748B] block font-medium">Discounts Granted</span>
          <span className="text-2xl font-bold text-[#C47750] block mt-1">
            ₹{totalDiscounts.toLocaleString('en-IN')}
          </span>
          <p className="text-[11px] text-[#64748B] mt-1">Promotional voucher benefits</p>
        </div>

        <div className="bg-white border border-[#E2E8F0] p-5 rounded-xl shadow-xs">
          <span className="text-xs text-[#64748B] block font-medium">Shipping Collected</span>
          <span className="text-2xl font-bold text-[#0F172A] block mt-1">
            ₹{totalShipping.toLocaleString('en-IN')}
          </span>
          <p className="text-[11px] text-[#64748B] mt-1">Courier transit charges</p>
        </div>

        <div className="bg-white border border-[#E2E8F0] p-5 rounded-xl shadow-xs">
          <span className="text-xs text-[#64748B] block font-medium">Net Settled Revenue</span>
          <span className="text-2xl font-bold text-[#10382D] block mt-1">
            ₹{netCollected.toLocaleString('en-IN')}
          </span>
          <p className="text-[11px] text-[#64748B] mt-1">Verified collected funds</p>
        </div>
      </div>

      {/* Product Performance Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-xs p-6 space-y-4">
        <h2 className="font-serif text-base font-semibold text-[#0F172A] pb-2 border-b border-[#E2E8F0]">
          Product Performance & Workshop Stock
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F9FA] text-[#64748B] uppercase text-[10px]">
              <tr>
                <th className="p-3">Product Name</th>
                <th className="p-3">SKU</th>
                <th className="p-3">Unit Price</th>
                <th className="p-3">Available Stock</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="p-3 font-medium text-[#0F172A]">{p.name}</td>
                  <td className="p-3 font-mono text-[#64748B]">{p.sku}</td>
                  <td className="p-3 font-semibold text-[#10382D]">
                    ₹{Number(p.price).toLocaleString('en-IN')}
                  </td>
                  <td className="p-3 font-mono">{p.stock_quantity} units</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        p.status === 'published' ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-100'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
