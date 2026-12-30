'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShoppingCart,
  Search,
  Filter,
  Eye,
  Clock,
  CheckCircle,
  Truck,
  FileText,
  AlertCircle,
  Download,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Order } from '@/lib/supabase/types';

export default function AdminOrdersPage() {
  const supabase = createClient();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*, items:order_items(*)')
        .order('created_at', { ascending: false });

      if (data) setOrders(data as Order[]);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filteredOrders = orders.filter((o) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        o.order_number.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_email.toLowerCase().includes(q) ||
        (o.tracking_number && o.tracking_number.toLowerCase().includes(q));
      if (!match) return false;
    }

    if (statusFilter !== 'all' && o.status !== statusFilter) return false;
    if (paymentFilter !== 'all' && o.payment_status !== paymentFilter) return false;

    return true;
  });

  // Export Orders CSV
  const handleExportCSV = () => {
    const headers = ['Order Number', 'Date', 'Customer Name', 'Email', 'Phone', 'Subtotal', 'Discount', 'Shipping', 'Total', 'Payment Status', 'Order Status', 'Courier Tracking'];
    const rows = filteredOrders.map((o) => [
      o.order_number,
      new Date(o.created_at).toISOString().slice(0, 10),
      `"${o.customer_name.replace(/"/g, '""')}"`,
      o.customer_email,
      o.customer_phone,
      o.subtotal,
      o.discount_amount,
      o.shipping_fee,
      o.total_amount,
      o.payment_status,
      o.status,
      o.tracking_number || '',
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `zipal_orders_${new Date().toISOString().slice(0, 10)}.csv`);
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
            Client Orders & Fulfillment
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Track customer orders, manage parcel status, enter courier tracking numbers, and print invoices.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="px-3.5 py-2 bg-white border border-[#E2E8F0] text-xs font-semibold rounded-lg text-[#0F172A] hover:bg-[#F8F9FA] flex items-center gap-1.5 shadow-xs"
        >
          <Download className="w-3.5 h-3.5 text-[#64748B]" />
          <span>Export Orders CSV</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-[#E2E8F0] p-4 rounded-xl shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search order number, client name, email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#F8F9FA] border border-[#E2E8F0] rounded-lg py-2 pl-9 pr-3 text-xs text-[#0F172A] focus:outline-none focus:border-[#174C3C]"
          />
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto text-xs">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#F8F9FA] border border-[#E2E8F0] rounded-lg py-2 px-3 text-[#0F172A]"
          >
            <option value="all">All Fulfillment Statuses</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="bg-[#F8F9FA] border border-[#E2E8F0] rounded-lg py-2 px-3 text-[#0F172A]"
          >
            <option value="all">All Payments</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#64748B]">Loading orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#64748B]">
            <ShoppingCart className="w-8 h-8 mx-auto text-[#CBD5E1] mb-2" />
            <p className="font-medium text-[#0F172A]">No orders found matching filters</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F9FA] border-b border-[#E2E8F0] text-[#64748B] uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-3.5 pl-5">Order #</th>
                  <th className="p-3.5">Date</th>
                  <th className="p-3.5">Client Details</th>
                  <th className="p-3.5">Items</th>
                  <th className="p-3.5">Payment</th>
                  <th className="p-3.5">Fulfillment</th>
                  <th className="p-3.5">Total</th>
                  <th className="p-3.5 pr-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#F8F9FA]/80 transition-colors">
                    <td className="p-3.5 pl-5 font-mono font-bold text-[#10382D]">
                      <Link href={`/orders/${ord.id}`} className="hover:underline">
                        {ord.order_number}
                      </Link>
                    </td>

                    <td className="p-3.5 text-[#64748B]">
                      {new Date(ord.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>

                    <td className="p-3.5">
                      <span className="block font-medium text-[#0F172A]">{ord.customer_name}</span>
                      <span className="block text-[11px] text-[#64748B]">{ord.customer_email}</span>
                      <span className="block text-[10px] text-[#64748B] font-mono">{ord.customer_phone}</span>
                    </td>

                    <td className="p-3.5 font-medium text-[#0F172A]">
                      {ord.items?.length || 1} items
                    </td>

                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          ord.payment_status === 'paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {ord.payment_status}
                      </span>
                    </td>

                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          ord.status === 'delivered'
                            ? 'bg-emerald-100 text-emerald-800'
                            : ord.status === 'shipped'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-zinc-100 text-zinc-800'
                        }`}
                      >
                        {ord.status}
                      </span>
                    </td>

                    <td className="p-3.5 font-semibold text-[#0F172A]">
                      ₹{Number(ord.total_amount).toLocaleString('en-IN')}
                    </td>

                    <td className="p-3.5 pr-5 text-right">
                      <Link
                        href={`/orders/${ord.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-white border border-[#CBD5E1] rounded text-[11px] font-medium text-[#0F172A] hover:border-[#174C3C]"
                      >
                        <Eye className="w-3 h-3 text-[#174C3C]" />
                        <span>Manage</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
