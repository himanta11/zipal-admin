'use client';

import React, { useState, useEffect } from 'react';
import { Users, Search, ShoppingBag, Mail, Phone, Calendar } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Profile, Order } from '@/lib/supabase/types';

interface CustomerSummary {
  id: string;
  email: string;
  full_name: string | null;
  created_at: string;
  orderCount: number;
  totalSpent: number;
}

export default function AdminCustomersPage() {
  const supabase = createClient();
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchCustomers = async () => {
      setLoading(true);
      try {
        const [profRes, ordRes] = await Promise.all([
          supabase.from('profiles').select('*').order('created_at', { ascending: false }),
          supabase.from('orders').select('user_id, customer_email, total_amount, payment_status'),
        ]);

        const profiles = (profRes.data as Profile[]) || [];
        const orders = (ordRes.data as any[]) || [];

        const summaries: CustomerSummary[] = profiles.map((p) => {
          const userOrders = orders.filter(
            (o) => o.user_id === p.id || o.customer_email?.toLowerCase() === p.email?.toLowerCase()
          );
          const orderCount = userOrders.length;
          const totalSpent = userOrders
            .filter((o) => o.payment_status === 'paid' || o.payment_status === 'pending')
            .reduce((sum, o) => sum + Number(o.total_amount), 0);

          return {
            id: p.id,
            email: p.email,
            full_name: p.full_name,
            created_at: p.created_at,
            orderCount,
            totalSpent,
          };
        });

        setCustomers(summaries);
      } catch (err) {
        console.error('Error fetching customers:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  const filtered = customers.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.email.toLowerCase().includes(q) ||
      (c.full_name && c.full_name.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-6 border-b border-[#E2E8F0]">
        <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#0F172A]">
          Customer Directory & Loyalty
        </h1>
        <p className="text-xs text-[#64748B] mt-1">
          Registered patrons, purchase frequency, and cumulative lifetime value.
        </p>
      </div>

      {/* Search */}
      <div className="bg-white border border-[#E2E8F0] p-4 rounded-xl shadow-xs flex items-center justify-between">
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search patron by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#F8F9FA] border border-[#E2E8F0] rounded-lg py-2 pl-9 pr-3 text-xs text-[#0F172A]"
          />
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
        </div>
        <span className="text-xs text-[#64748B]">
          {filtered.length} client accounts registered
        </span>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#64748B]">Loading customer directory...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#64748B]">
            <Users className="w-8 h-8 mx-auto text-[#CBD5E1] mb-2" />
            <p className="font-medium text-[#0F172A]">No customer accounts found</p>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F9FA] border-b border-[#E2E8F0] text-[#64748B] uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3.5 pl-5">Client Name</th>
                <th className="p-3.5">Email</th>
                <th className="p-3.5">Joined</th>
                <th className="p-3.5">Orders</th>
                <th className="p-3.5 pr-5 text-right">Lifetime Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[#F8F9FA]/80 transition-colors">
                  <td className="p-3.5 pl-5 font-semibold text-[#0F172A]">
                    {c.full_name || 'Guest Connoisseur'}
                  </td>
                  <td className="p-3.5 text-[#64748B] font-mono">{c.email}</td>
                  <td className="p-3.5 text-[#64748B]">
                    {new Date(c.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="p-3.5 font-medium text-[#0F172A]">{c.orderCount} orders</td>
                  <td className="p-3.5 pr-5 text-right font-bold text-[#10382D]">
                    ₹{c.totalSpent.toLocaleString('en-IN')}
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
