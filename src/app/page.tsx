import React from 'react';
import { createClient } from '@/lib/supabase/server';
import { AdminOverviewView } from '@/components/admin/AdminOverviewView';
import { Order, Product, ActivityLog, Review } from '@/lib/supabase/types';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const supabase = await createClient();

  let orders: Order[] = [];
  let products: Product[] = [];
  let customersCount = 0;
  let activityLogs: ActivityLog[] = [];
  let recentReviews: Review[] = [];

  try {
    const [ordRes, prodRes, custRes, actRes, revRes] = await Promise.all([
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(10),
      supabase
        .from('reviews')
        .select('*, product:products(name, slug)')
        .order('created_at', { ascending: false })
        .limit(5),
    ]);

    if (ordRes.data) orders = ordRes.data as Order[];
    if (prodRes.data) products = prodRes.data as Product[];
    customersCount = custRes.count || 0;
    if (actRes.data) activityLogs = actRes.data as ActivityLog[];
    if (revRes.data) recentReviews = revRes.data as Review[];
  } catch (err) {
    console.warn('Admin overview metrics skipped:', err);
  }

  return (
    <AdminOverviewView
      initialOrders={orders}
      initialProducts={products}
      customersCount={customersCount}
      activityLogs={activityLogs}
      initialReviews={recentReviews}
    />
  );
}
