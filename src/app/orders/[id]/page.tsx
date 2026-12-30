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
  MessageSquare,
  Loader2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Order, OrderItem } from '@/lib/supabase/types';
import { runAdminMutation } from '@/lib/admin-save';
import { buildOrderStatusWhatsAppMessage } from '@/lib/whatsapp';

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

  // WhatsApp Meta Cloud API Notification state
  const [waConfigured, setWaConfigured] = useState<boolean | null>(null);
  const [waPhone, setWaPhone] = useState<string>('');
  const [waMode, setWaMode] = useState<'text' | 'template'>('text');
  const [waTemplateName, setWaTemplateName] = useState<string>('');
  const [waTemplateLang, setWaTemplateLang] = useState<string>('en');
  const [waMessage, setWaMessage] = useState<string>('');
  const [waMessageEdited, setWaMessageEdited] = useState<boolean>(false);
  const [waSendOnSave, setWaSendOnSave] = useState<boolean>(false);
  const [sendingWa, setSendingWa] = useState<boolean>(false);
  const [waStatusNote, setWaStatusNote] = useState<{ text: string; isError?: boolean } | null>(null);

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const timeoutFallback = new Promise<{ data: Order | null }>((resolve) =>
        setTimeout(() => resolve({ data: null }), 8000)
      );
      const queryPromise = supabase
        .from('orders')
        .select('*, items:order_items(*)')
        .eq('id', id)
        .maybeSingle();

      const res = await Promise.race([queryPromise, timeoutFallback]);
      if (res?.data) {
        const ord = res.data as Order;
        setOrder(ord);
        setStatus(ord.status);
        setPaymentStatus(ord.payment_status);
        setCourier(ord.tracking_courier || 'Bluedart Express');
        setTrackingNumber(ord.tracking_number || '');
        setInternalNotes(ord.notes || '');
        setWaPhone(ord.customer_phone || '');
        setWaMessageEdited(false);
      }
    } catch (err) {
      console.warn('Order fetch skipped:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    fetch('/api/whatsapp/send-order-status')
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => {
        if (cfg) {
          setWaConfigured(Boolean(cfg.configured));
          if (cfg.templateName) setWaTemplateName(cfg.templateName);
          if (cfg.templateLanguage) setWaTemplateLang(cfg.templateLanguage);
        }
      })
      .catch(() => {
        setWaConfigured(false);
      });
  }, [id]);

  // Keep preview WhatsApp message synced with status/courier/tracking unless manually customized
  useEffect(() => {
    if (!order || waMessageEdited) return;
    setWaMessage(
      buildOrderStatusWhatsAppMessage({
        customerName: order.customer_name,
        orderNumber: order.order_number,
        status,
        courier,
        trackingNumber,
        totalAmount: order.total_amount,
      })
    );
  }, [order, status, courier, trackingNumber, waMessageEdited]);

  const sendWhatsAppNotification = async (overrideOrder?: Order) => {
    const targetOrder = overrideOrder || order;
    if (!targetOrder) return;

    setSendingWa(true);
    setWaStatusNote(null);

    try {
      const response = await fetch('/api/whatsapp/send-order-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: targetOrder.id,
          customerPhone: waPhone || targetOrder.customer_phone,
          customerName: targetOrder.customer_name,
          orderNumber: targetOrder.order_number,
          status,
          courier,
          trackingNumber,
          totalAmount: targetOrder.total_amount,
          mode: waMode,
          customMessage: waMessage,
          templateName: waTemplateName,
          templateLanguage: waTemplateLang,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to send WhatsApp update.');
      }

      setWaStatusNote({
        text: `WhatsApp sent to +${data.recipientPhone}${data.messageId ? ` (ID: ${data.messageId.slice(0, 18)}...)` : ''}.`,
      });
    } catch (err) {
      setWaStatusNote({
        text: err instanceof Error ? err.message : 'Failed to send WhatsApp message.',
        isError: true,
      });
    } finally {
      setSendingWa(false);
    }
  };

  const handleUpdate = async () => {
    setSaving(true);
    setNotification(null);

    try {
      await runAdminMutation(
        supabase
          .from('orders')
          .update({
            status,
            payment_status: paymentStatus,
            tracking_courier: courier,
            tracking_number: trackingNumber,
            notes: internalNotes,
            updated_at: new Date().toISOString(),
          })
          .eq('id', id)
      );

      try {
        await supabase.from('activity_logs').insert({
          action: 'ORDER_STATUS_CHANGED',
          details: {
            order_number: order?.order_number,
            new_status: status,
            new_payment_status: paymentStatus,
            tracking_number: trackingNumber,
          },
        });
      } catch {
        // Ignore audit log error after order save
      }

      if (waSendOnSave && order) {
        await sendWhatsAppNotification(order);
      }

      setNotification({ text: 'Order details and courier tracking updated successfully!' });
      fetchOrder();
    } catch (err) {
      setNotification({
        text: err instanceof Error ? err.message : 'Failed to update order.',
        isError: true,
      });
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

          {/* WhatsApp Meta Cloud API Notification Card */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-600" />
                <h3 className="font-serif text-sm font-semibold text-[#0F172A]">
                  WhatsApp Order Update
                </h3>
              </div>
              {waConfigured === true ? (
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-semibold">
                  Meta Connected
                </span>
              ) : waConfigured === false ? (
                <Link
                  href="/settings"
                  className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold hover:underline"
                >
                  Configure API
                </Link>
              ) : null}
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Customer WhatsApp Number
                </label>
                <input
                  type="tel"
                  placeholder="+919864012345"
                  value={waPhone}
                  onChange={(e) => setWaPhone(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg font-mono text-[#0F172A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setWaMode('text')}
                  className={`py-1.5 px-2.5 rounded-lg border text-[11px] font-semibold transition-colors ${
                    waMode === 'text'
                      ? 'bg-[#174C3C] text-white border-[#174C3C]'
                      : 'bg-[#F8F9FA] text-[#475569] border-[#CBD5E1]'
                  }`}
                >
                  Direct Text
                </button>
                <button
                  type="button"
                  onClick={() => setWaMode('template')}
                  className={`py-1.5 px-2.5 rounded-lg border text-[11px] font-semibold transition-colors ${
                    waMode === 'template'
                      ? 'bg-[#174C3C] text-white border-[#174C3C]'
                      : 'bg-[#F8F9FA] text-[#475569] border-[#CBD5E1]'
                  }`}
                >
                  Meta Template
                </button>
              </div>

              {waMode === 'template' ? (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[#475569] font-semibold mb-1">
                      Template Name
                    </label>
                    <input
                      type="text"
                      placeholder="order_status_update"
                      value={waTemplateName}
                      onChange={(e) => setWaTemplateName(e.target.value)}
                      className="w-full p-2 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg font-mono text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#475569] font-semibold mb-1">
                      Language
                    </label>
                    <input
                      type="text"
                      placeholder="en"
                      value={waTemplateLang}
                      onChange={(e) => setWaTemplateLang(e.target.value)}
                      className="w-full p-2 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg font-mono text-[#0F172A]"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[#475569] font-semibold">Message Preview</label>
                    {waMessageEdited && (
                      <button
                        type="button"
                        onClick={() => setWaMessageEdited(false)}
                        className="text-[10px] text-[#174C3C] hover:underline"
                      >
                        Reset Auto Message
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={5}
                    value={waMessage}
                    onChange={(e) => {
                      setWaMessage(e.target.value);
                      setWaMessageEdited(true);
                    }}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[11px] text-[#0F172A] leading-relaxed"
                  />
                </div>
              )}

              <label className="flex items-center gap-2 cursor-pointer text-[11px] text-[#475569]">
                <input
                  type="checkbox"
                  checked={waSendOnSave}
                  onChange={(e) => setWaSendOnSave(e.target.checked)}
                  className="rounded text-[#174C3C]"
                />
                <span>Also send on &ldquo;Save Order Changes&rdquo;</span>
              </label>

              {waStatusNote && (
                <div
                  className={`p-2.5 rounded-lg border text-[11px] ${
                    waStatusNote.isError
                      ? 'bg-red-50 border-red-200 text-red-700'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  }`}
                >
                  {waStatusNote.text}
                </div>
              )}

              <button
                type="button"
                disabled={sendingWa}
                onClick={() => sendWhatsAppNotification()}
                className="w-full py-2.5 bg-[#10382D] hover:bg-[#174C3C] text-white rounded-lg font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
              >
                {sendingWa ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5 text-emerald-300" />
                )}
                <span>{sendingWa ? 'Sending WhatsApp...' : 'Send WhatsApp Update'}</span>
              </button>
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
