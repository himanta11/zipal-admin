'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Printer,
  Truck,
  CheckCircle,
  Clock,
  Package,
  AlertCircle,
  Save,
  Send,
  User,
  MapPin,
  CreditCard,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Order, OrderItem } from '@/lib/supabase/types';

interface OrderDetailProps {
  params: Promise<{ id: string }>;
}

export default function OrderDetailPage({ params }: OrderDetailProps) {
  const { id } = use(params);
  const router = useRouter();
  const supabase = createClient();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  // Form states for updates
  const [status, setStatus] = useState<string>('pending');
  const [paymentStatus, setPaymentStatus] = useState<string>('pending');
  const [courier, setCourier] = useState<string>('');
  const [trackingNumber, setTrackingNumber] = useState<string>('');
  const [internalNotes, setInternalNotes] = useState<string>('');

  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<{ text: string; isError?: boolean } | null>(null);

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*, items:order_items(*)')
        .eq('id', id)
        .maybeSingle();

      if (data) {
        const ord = data as Order;
        setOrder(ord);
        setStatus(ord.status);
        setPaymentStatus(ord.payment_status);
        setCourier(ord.tracking_courier || 'Bluedart Express');
        setTrackingNumber(ord.tracking_number || '');
        setInternalNotes(ord.notes || '');
      }
    } catch (err) {
      console.error('Error fetching order', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const handleUpdate = async () => {
    setSaving(true);
    setNotification(null);

    try {
      const { error } = await supabase
        .from('orders')
        .update({
          status,
          payment_status: paymentStatus,
          tracking_courier: courier,
          tracking_number: trackingNumber,
          notes: internalNotes,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;

      // Log activity
      await supabase.from('activity_logs').insert({
        action: 'ORDER_STATUS_CHANGED',
        details: {
          order_number: order?.order_number,
          new_status: status,
          new_payment_status: paymentStatus,
          tracking_number: trackingNumber,
        },
      });

      setNotification({ text: 'Order details and courier tracking updated successfully!' });
      fetchOrder();
    } catch (err: any) {
      setNotification({ text: err.message, isError: true });
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return <div className="p-12 text-center text-xs text-[#64748B]">Loading order details...</div>;
  }

  if (!order) {
    return (
      <div className="p-12 text-center text-xs text-[#64748B]">
        <AlertCircle className="w-8 h-8 mx-auto text-red-500 mb-2" />
        <p className="font-medium text-[#0F172A]">Order not found</p>
        <Link href="/orders" className="text-[#174C3C] hover:underline mt-2 inline-block">
          &larr; Return to Orders List
        </Link>
      </div>
    );
  }

  const shippingAddr = order.shipping_address as any;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div className="flex items-center gap-3">
          <Link
            href="/orders"
            className="p-2 bg-white border border-[#E2E8F0] rounded-lg text-[#64748B] hover:text-[#0F172A]"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-2xl font-medium text-[#0F172A]">
                Order {order.order_number}
              </h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                  order.status === 'delivered'
                    ? 'bg-emerald-100 text-emerald-800'
                    : order.status === 'shipped'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {order.status}
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              Placed on {new Date(order.created_at).toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handlePrint}
            className="px-3.5 py-2 bg-white border border-[#E2E8F0] text-xs font-semibold rounded-lg text-[#0F172A] hover:bg-[#F8F9FA] flex items-center gap-1.5 shadow-xs"
          >
            <Printer className="w-3.5 h-3.5 text-[#64748B]" />
            <span>Print Invoice</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleUpdate}
            className="px-5 py-2 bg-[#174C3C] hover:bg-[#10382D] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5 text-[#C47750]" />
            <span>{saving ? 'Updating...' : 'Save Order Changes'}</span>
          </button>
        </div>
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

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Items & Summary */}
        <div className="lg:col-span-8 space-y-6">
          {/* Purchased Items Table */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-4">
            <h2 className="font-serif text-base font-semibold text-[#0F172A] pb-3 border-b border-[#E2E8F0]">
              Purchased Items ({order.items?.length || 0})
            </h2>

            <div className="divide-y divide-[#E2E8F0]">
              {order.items?.map((item) => (
                <div key={item.id} className="py-4 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-medium text-[#0F172A] text-sm block">
                      {item.product_name}
                    </span>
                    {item.variant_title && (
                      <span className="text-[#64748B] block mt-0.5">
                        Variant: {item.variant_title}
                      </span>
                    )}
                    <span className="text-[11px] text-[#64748B] font-mono block mt-0.5">
                      SKU: {item.product_sku || 'N/A'}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="font-bold text-[#0F172A]">
                      ₹{Number(item.total_price).toLocaleString('en-IN')}
                    </span>
                    <span className="text-[11px] text-[#64748B] block mt-0.5">
                      ₹{Number(item.unit_price).toLocaleString('en-IN')} &times; {item.quantity}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Financial Totals */}
            <div className="pt-4 border-t border-[#E2E8F0] space-y-2 text-xs text-[#64748B]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-[#0F172A] font-medium">
                  ₹{Number(order.subtotal).toLocaleString('en-IN')}
                </span>
              </div>
              {Number(order.discount_amount) > 0 && (
                <div className="flex justify-between text-[#C47750]">
                  <span>Discount ({order.coupon_code || 'Voucher'})</span>
                  <span>-₹{Number(order.discount_amount).toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping Fee</span>
                <span>
                  {Number(order.shipping_fee) === 0 ? 'FREE' : `₹${order.shipping_fee}`}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E2E8F0] text-base font-bold text-[#10382D]">
                <span>Total Amount</span>
                <span>₹{Number(order.total_amount).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Internal Notes */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-3">
            <h3 className="font-serif text-sm font-semibold text-[#0F172A]">
              Internal Workshop Notes
            </h3>
            <textarea
              rows={3}
              placeholder="Add internal notes about artisan inspection, specific loom dye lots, or courier pickups..."
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-xs text-[#0F172A]"
            />
          </div>
        </div>

        {/* Right Column: Status Controls & Client Info */}
        <div className="lg:col-span-4 space-y-6">
          {/* Order & Payment Controls */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="font-serif text-sm font-semibold text-[#0F172A] pb-2 border-b border-[#E2E8F0]">
              Fulfillment & Payment
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Order Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Processing (Packaging in Muslin)</option>
                  <option value="shipped">Shipped (In Transit)</option>
                  <option value="delivered">Delivered to Client</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Payment Status
                </label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                >
                  <option value="paid">Paid (Verified)</option>
                  <option value="pending">Pending (Awaiting Collection/COD)</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>
            </div>
          </div>

          {/* Courier & Tracking */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="font-serif text-sm font-semibold text-[#0F172A] pb-2 border-b border-[#E2E8F0]">
              Courier & Consignment
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Courier Partner
                </label>
                <input
                  type="text"
                  placeholder="e.g. Bluedart Express / Delhivery"
                  value={courier}
                  onChange={(e) => setCourier(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Consignment / Tracking Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. BD781005928IN"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg font-mono text-[#0F172A]"
                />
              </div>
            </div>
          </div>

          {/* Client Details Card */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs space-y-4 text-xs">
            <h3 className="font-serif text-sm font-semibold text-[#0F172A] pb-2 border-b border-[#E2E8F0]">
              Client & Shipping
            </h3>

            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <User className="w-4 h-4 text-[#C47750] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-[#0F172A] block">{order.customer_name}</span>
                  <span className="text-[#64748B] block">{order.customer_email}</span>
                  <span className="text-[#64748B] block">{order.customer_phone}</span>
                </div>
              </div>

              <div className="flex items-start gap-2 pt-2 border-t border-[#E2E8F0]">
                <MapPin className="w-4 h-4 text-[#C47750] shrink-0 mt-0.5" />
                <div className="text-[#64748B]">
                  <p>{shippingAddr?.address_line1}</p>
                  {shippingAddr?.address_line2 && <p>{shippingAddr?.address_line2}</p>}
                  <p>
                    {shippingAddr?.city}, {shippingAddr?.state} - {shippingAddr?.postal_code}
                  </p>
                  <p className="font-semibold text-[#0F172A] mt-1">{shippingAddr?.country || 'India'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
