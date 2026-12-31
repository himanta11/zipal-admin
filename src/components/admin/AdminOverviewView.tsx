'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  ShoppingCart,
  Package,
  AlertTriangle,
  Users,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  CheckCircle2,
  FileSpreadsheet,
  Star,
  MessageSquare,
} from 'lucide-react';
import { Order, Product, ActivityLog, Review } from '@/lib/supabase/types';

interface OverviewProps {
  initialOrders: Order[];
  initialProducts: Product[];
  customersCount: number;
  activityLogs: ActivityLog[];
  initialReviews?: Review[];
}

export function AdminOverviewView({
  initialOrders,
  initialProducts,
  customersCount,
  activityLogs,
  initialReviews = [],
}: OverviewProps) {
  const [dateFilter, setDateFilter] = useState<'today' | '7days' | '30days' | 'all'>('30days');

  // Filter orders by date range
  const filteredOrders = initialOrders.filter((order) => {
    if (dateFilter === 'all') return true;
    const orderDate = new Date(order.created_at).getTime();
    const now = Date.now();
    if (dateFilter === 'today') {
      return now - orderDate <= 24 * 60 * 60 * 1000;
    }
    if (dateFilter === '7days') {
      return now - orderDate <= 7 * 24 * 60 * 60 * 1000;
    }
    if (dateFilter === '30days') {
      return now - orderDate <= 30 * 24 * 60 * 60 * 1000;
    }
    return true;
  });

  // Calculate Metrics
  const totalRevenue = filteredOrders
    .filter((o) => o.payment_status === 'paid' || o.payment_method === 'test_mode')
    .reduce((sum, o) => sum + Number(o.total_amount), 0);

  const pendingOrders = initialOrders.filter(
    (o) => o.status === 'pending' || o.status === 'processing'
  );

  const publishedProducts = initialProducts.filter((p) => p.status === 'published');
  const lowStockProducts = initialProducts.filter(
    (p) => p.track_inventory && p.stock_quantity <= (p.low_stock_threshold || 3)
  );

  const recentOrders = initialOrders.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Top Header & Date Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#0F172A]">
            Executive Overview
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Real-time financial and fulfillment metrics for Zipal.in single-seller operations.
          </p>
        </div>

        {/* Date Filter Buttons */}
        <div className="flex items-center gap-1.5 p-1 bg-white border border-[#E2E8F0] rounded-lg text-xs font-medium text-[#64748B]">
          <button
            type="button"
            onClick={() => setDateFilter('today')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              dateFilter === 'today' ? 'bg-[#10382D] text-white shadow-xs' : 'hover:text-[#0F172A]'
            }`}
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setDateFilter('7days')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              dateFilter === '7days' ? 'bg-[#10382D] text-white shadow-xs' : 'hover:text-[#0F172A]'
            }`}
          >
            Last 7 Days
          </button>
          <button
            type="button"
            onClick={() => setDateFilter('30days')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              dateFilter === '30days' ? 'bg-[#10382D] text-white shadow-xs' : 'hover:text-[#0F172A]'
            }`}
          >
            Last 30 Days
          </button>
          <button
            type="button"
            onClick={() => setDateFilter('all')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              dateFilter === 'all' ? 'bg-[#10382D] text-white shadow-xs' : 'hover:text-[#0F172A]'
            }`}
          >
            All Time
          </button>
        </div>
      </div>

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Metric 1: Total Sales */}
        <div className="bg-white border border-[#E2E8F0] p-5 rounded-xl shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#64748B] mb-2 font-medium">
            <span>Period Net Sales</span>
            <div className="p-2 rounded-lg bg-[#FAF8F3] text-[#10382D]">
              <TrendingUp className="w-4 h-4 text-[#C47750]" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#0F172A]">
              ₹{totalRevenue.toLocaleString('en-IN')}
            </span>
          </div>
          <p className="text-[11px] text-[#64748B] mt-2">
            From {filteredOrders.length} orders in this period
          </p>
        </div>

        {/* Metric 2: Pending Orders */}
        <div className="bg-white border border-[#E2E8F0] p-5 rounded-xl shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#64748B] mb-2 font-medium">
            <span>Awaiting Fulfillment</span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-700">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#0F172A]">
              {pendingOrders.length}
            </span>
            <span className="text-xs text-amber-700 font-medium">Orders</span>
          </div>
          <p className="text-[11px] text-[#64748B] mt-2">
            Ready for packaging & courier dispatch
          </p>
        </div>

        {/* Metric 3: Active Products */}
        <div className="bg-white border border-[#E2E8F0] p-5 rounded-xl shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#64748B] mb-2 font-medium">
            <span>Published Products</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#0F172A]">
              {publishedProducts.length}
            </span>
            <span className="text-xs text-[#64748B]">/ {initialProducts.length} total</span>
          </div>
          <p className="text-[11px] text-[#64748B] mt-2">
            Live on customer storefront
          </p>
        </div>

        {/* Metric 4: Low Stock Alert */}
        <div className="bg-white border border-[#E2E8F0] p-5 rounded-xl shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#64748B] mb-2 font-medium">
            <span>Low Stock Items</span>
            <div className="p-2 rounded-lg bg-red-50 text-red-700">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-red-600">
              {lowStockProducts.length}
            </span>
            <span className="text-xs text-red-600 font-medium">Attention Required</span>
          </div>
          <p className="text-[11px] text-[#64748B] mt-2">
            Under minimum threshold
          </p>
        </div>
      </div>

      {/* Grid: Recent Orders & Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Recent Orders Table */}
        <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl shadow-xs overflow-hidden">
          <div className="p-5 border-b border-[#E2E8F0] flex items-center justify-between">
            <div>
              <h2 className="font-serif text-lg font-medium text-[#0F172A]">
                Recent Orders
              </h2>
              <p className="text-xs text-[#64748B]">Real purchases registered in database</p>
            </div>
            <Link
              href="/orders"
              className="text-xs text-[#174C3C] font-semibold hover:underline"
            >
              View All Orders &rarr;
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="p-12 text-center text-xs text-[#64748B]">
              <ShoppingCart className="w-8 h-8 mx-auto text-[#CBD5E1] mb-2" />
              <p className="font-medium text-[#0F172A]">No orders recorded yet</p>
              <p className="mt-1">
                When clients check out on Zipal.in, their orders and courier tracking will show here in real time.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8F9FA] border-b border-[#E2E8F0] text-[#64748B] uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3.5 pl-5">Order #</th>
                    <th className="p-3.5">Customer</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Payment</th>
                    <th className="p-3.5 pr-5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {recentOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-[#F8F9FA]/60 transition-colors">
                      <td className="p-3.5 pl-5 font-mono font-semibold text-[#10382D]">
                        <Link href={`/orders/${ord.id}`} className="hover:underline">
                          {ord.order_number}
                        </Link>
                      </td>
                      <td className="p-3.5">
                        <span className="block font-medium text-[#0F172A]">{ord.customer_name}</span>
                        <span className="block text-[11px] text-[#64748B]">{ord.customer_email}</span>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                            ord.status === 'delivered'
                              ? 'bg-emerald-100 text-emerald-800'
                              : ord.status === 'shipped'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                            ord.payment_status === 'paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-zinc-100 text-zinc-800'
                          }`}
                        >
                          {ord.payment_status}
                        </span>
                      </td>
                      <td className="p-3.5 pr-5 text-right font-semibold text-[#0F172A]">
                        ₹{Number(ord.total_amount).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Low Stock Alerts & Quick Actions */}
        <div className="lg:col-span-4 space-y-6">
          {/* Low Stock Alerts Box */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] mb-4">
              <h3 className="font-serif text-base font-medium text-[#0F172A]">
                Inventory Alerts
              </h3>
              <Link href="/inventory" className="text-xs text-[#174C3C] hover:underline font-semibold">
                Manage
              </Link>
            </div>

            {lowStockProducts.length === 0 ? (
              <p className="text-xs text-[#64748B] py-2">
                All catalog inventory levels are healthy.
              </p>
            ) : (
              <div className="space-y-3">
                {lowStockProducts.slice(0, 4).map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-2.5 bg-[#FAF8F3] border border-[#E8E5DD] rounded-lg text-xs">
                    <div>
                      <p className="font-medium text-[#0F172A] truncate max-w-[170px]">{p.name}</p>
                      <p className="text-[10px] text-[#64748B]">SKU: {p.sku}</p>
                    </div>
                    <span className="font-bold text-red-600 px-2 py-0.5 bg-red-50 border border-red-200 rounded">
                      {p.stock_quantity} left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Client Reviews */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] mb-3">
              <h3 className="font-serif text-base font-medium text-[#0F172A] flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-[#C47750]" />
                <span>Recent Reviews</span>
              </h3>
              <Link href="/reviews" className="text-xs text-[#174C3C] hover:underline font-semibold">
                Manage All
              </Link>
            </div>

            {initialReviews.length === 0 ? (
              <p className="text-xs text-[#64748B]">No client reviews submitted yet.</p>
            ) : (
              <div className="space-y-3 text-xs">
                {initialReviews.slice(0, 4).map((rev) => (
                  <div key={rev.id} className="pb-2.5 border-b border-[#E2E8F0]/60 last:border-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#10382D] truncate">
                        {rev.reviewer_name || rev.customer_name || 'Customer'}
                      </span>
                      <div className="flex items-center text-[#C47750] shrink-0">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-current" />
                        ))}
                      </div>
                    </div>
                    {rev.product?.name && (
                      <span className="block text-[10px] text-[#64748B] truncate">
                        on {rev.product.name}
                      </span>
                    )}
                    <p className="text-[11px] text-[#475569] line-clamp-2">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Administrative Activity */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs">
            <h3 className="font-serif text-base font-medium text-[#0F172A] pb-3 border-b border-[#E2E8F0] mb-3">
              System Audit Trail
            </h3>

            {activityLogs.length === 0 ? (
              <p className="text-xs text-[#64748B]">No recent logs recorded.</p>
            ) : (
              <div className="space-y-3 text-xs">
                {activityLogs.slice(0, 4).map((log) => (
                  <div key={log.id} className="pb-2 border-b border-[#E2E8F0]/60 last:border-0">
                    <span className="font-semibold text-[#10382D] block">
                      {log.action}
                    </span>
                    <span className="text-[11px] text-[#64748B]">
                      {log.user_email || 'System'} &bull;{' '}
                      {new Date(log.created_at).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
