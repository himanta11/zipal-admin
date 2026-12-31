'use client';

import React, { useState, useEffect } from 'react';
import { Settings, Save, Shield, CheckCircle, AlertCircle, MessageSquare } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { SiteSetting } from '@/lib/supabase/types';
import { runAdminMutation } from '@/lib/admin-save';

export default function AdminSettingsPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<{ text: string; isError?: boolean } | null>(null);

  // Store General
  const [storeName, setStoreName] = useState('Zipal.in');
  const [tagline, setTagline] = useState('The Finest of Assam & Northeast India');
  const [email, setEmail] = useState('zipalshopping@gmail.com');
  const [phone, setPhone] = useState('+91 98640 12345');
  const [address, setAddress] = useState('Brahmaputra Heritage Enclave, G.S. Road, Guwahati, Assam 781005');
  const [currency, setCurrency] = useState('INR');

  // Shipping
  const [freeShippingThreshold, setFreeShippingThreshold] = useState<number | string>(1999);
  const [standardShippingRate, setStandardShippingRate] = useState<number | string>(149);
  const [expressShippingRate, setExpressShippingRate] = useState<number | string>(299);
  const [returnWindowDays, setReturnWindowDays] = useState<number | string>(7);

  // Payment Gateway
  const [razorpayKeyId, setRazorpayKeyId] = useState('rzp_test_zipal_demo');
  const [razorpayKeySecret, setRazorpayKeySecret] = useState('••••••••••••••••');

  // WhatsApp Meta Cloud API
  const [waPhoneNumberId, setWaPhoneNumberId] = useState('');
  const [waTemplateName, setWaTemplateName] = useState('order_status_update');
  const [waTemplateLanguage, setWaTemplateLanguage] = useState('en');
  const [waTokenPresent, setWaTokenPresent] = useState<boolean | null>(null);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const timeoutFallback = new Promise<{ data: SiteSetting[] | null }>((resolve) =>
        setTimeout(() => resolve({ data: null }), 8000)
      );
      const res = await Promise.race([
        supabase.from('site_settings').select('*'),
        timeoutFallback,
      ]);
      if (res?.data) {
        res.data.forEach((s: SiteSetting) => {
          if (s.key === 'store_info') {
            setStoreName(s.value.name || 'Zipal.in');
            setTagline(s.value.tagline || '');
            setEmail(s.value.email || '');
            setPhone(s.value.phone || '');
            setAddress(s.value.address || '');
            setCurrency(s.value.currency || 'INR');
          } else if (s.key === 'shipping_policy') {
            setFreeShippingThreshold(s.value.free_shipping_threshold ?? 1999);
            setStandardShippingRate(s.value.standard_shipping_rate ?? 149);
            setExpressShippingRate(s.value.express_shipping_rate ?? 299);
            setReturnWindowDays(s.value.return_window_days ?? 7);
          } else if (s.key === 'payment_gateway') {
            setRazorpayKeyId(s.value.key_id || 'rzp_test_zipal_demo');
          } else if (s.key === 'whatsapp_config') {
            setWaPhoneNumberId(s.value.phone_number_id || '');
            setWaTemplateName(s.value.template_name || 'order_status_update');
            setWaTemplateLanguage(s.value.template_language || 'en');
          }
        });
      }
    } catch (err) {
      console.warn('Settings load skipped:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
    fetch('/api/whatsapp/send-order-status')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setWaTokenPresent(Boolean(d.hasToken));
      })
      .catch(() => setWaTokenPresent(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotification(null);

    try {
      await runAdminMutation(
        supabase.from('site_settings').upsert(
          [
            {
              key: 'store_info',
              value: {
                name: storeName.trim(),
                tagline: tagline.trim(),
                email: email.trim(),
                phone: phone.trim(),
                address: address.trim(),
                currency: currency.trim(),
              },
              updated_at: new Date().toISOString(),
            },
            {
              key: 'shipping_policy',
              value: {
                free_shipping_threshold: Number(freeShippingThreshold),
                standard_shipping_rate: Number(standardShippingRate),
                express_shipping_rate: Number(expressShippingRate),
                return_window_days: Number(returnWindowDays),
              },
              updated_at: new Date().toISOString(),
            },
            {
              key: 'payment_gateway',
              value: {
                key_id: razorpayKeyId.trim(),
                provider: 'Razorpay',
                mode: 'test',
              },
              updated_at: new Date().toISOString(),
            },
            {
              key: 'whatsapp_config',
              value: {
                phone_number_id: waPhoneNumberId.trim(),
                template_name: waTemplateName.trim() || 'order_status_update',
                template_language: waTemplateLanguage.trim() || 'en',
              },
              updated_at: new Date().toISOString(),
            },
          ],
          { onConflict: 'key' }
        )
      );

      setNotification({ text: 'Website & WhatsApp settings saved!' });
    } catch (err) {
      setNotification({
        text: err instanceof Error ? err.message : 'Failed to save settings.',
        isError: true,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#0F172A]">
            Store & Business Settings
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Brand info, client contact channels, pan-India courier fees, return window, and payment keys.
          </p>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="px-5 py-2 bg-[#174C3C] hover:bg-[#10382D] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-sm disabled:opacity-50"
        >
          <Save className="w-3.5 h-3.5 text-[#C47750]" />
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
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

      <form onSubmit={handleSave} className="space-y-6">
        {/* General Store Information */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-4">
          <h2 className="font-serif text-base font-semibold text-[#0F172A] pb-2 border-b border-[#E2E8F0]">
            1. Boutique Identity & Contact Channels
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[#475569] font-semibold mb-1">Store Name</label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
              />
            </div>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">Tagline</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
              />
            </div>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">Client Support Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
              />
            </div>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[#475569] font-semibold mb-1">Workshop Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
              />
            </div>
          </div>
        </div>

        {/* Shipping & Delivery Configuration */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-4">
          <h2 className="font-serif text-base font-semibold text-[#0F172A] pb-2 border-b border-[#E2E8F0]">
            2. Shipping Rates & Return Window
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block text-[#475569] font-semibold mb-1">
                Complimentary Shipping Threshold (₹)
              </label>
              <input
                type="number"
                value={freeShippingThreshold}
                onChange={(e) => setFreeShippingThreshold(e.target.value)}
                className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg font-bold text-[#10382D]"
              />
            </div>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">
                Standard Shipping Rate (₹)
              </label>
              <input
                type="number"
                value={standardShippingRate}
                onChange={(e) => setStandardShippingRate(e.target.value)}
                className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg font-bold text-[#0F172A]"
              />
            </div>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">
                Priority Air Shipping Rate (₹)
              </label>
              <input
                type="number"
                value={expressShippingRate}
                onChange={(e) => setExpressShippingRate(e.target.value)}
                className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg font-bold text-[#0F172A]"
              />
            </div>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">
                Return Window (Days)
              </label>
              <input
                type="number"
                value={returnWindowDays}
                onChange={(e) => setReturnWindowDays(e.target.value)}
                className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg font-bold text-[#0F172A]"
              />
            </div>
          </div>
        </div>

        {/* Razorpay Gateway Keys */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#E2E8F0]">
            <Shield className="w-4 h-4 text-[#C47750]" />
            <h2 className="font-serif text-base font-semibold text-[#0F172A]">
              3. Payment Gateway Configuration (Razorpay)
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[#475569] font-semibold mb-1">
                Razorpay Key ID
              </label>
              <input
                type="text"
                value={razorpayKeyId}
                onChange={(e) => setRazorpayKeyId(e.target.value)}
                className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg font-mono text-[#0F172A]"
              />
            </div>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">
                Razorpay Key Secret (Masked for Security)
              </label>
              <input
                type="password"
                disabled
                value={razorpayKeySecret}
                className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg font-mono text-[#94A3B8]"
              />
              <span className="text-[10px] text-[#94A3B8] block mt-1">
                Private key is stored in server-side environment variables and never displayed in browser.
              </span>
            </div>
          </div>
        </div>

        {/* Meta WhatsApp Cloud API Settings */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-600" />
              <h2 className="font-serif text-base font-semibold text-[#0F172A]">
                4. WhatsApp Order Notifications (Meta Cloud API)
              </h2>
            </div>
            {waTokenPresent === true ? (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-semibold">
                Access Token Loaded
              </span>
            ) : waTokenPresent === false ? (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold">
                Set WHATSAPP_ACCESS_TOKEN in Env
              </span>
            ) : null}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-[#475569] font-semibold mb-1">
                Meta Phone Number ID
              </label>
              <input
                type="text"
                placeholder="e.g. 123456789012345"
                value={waPhoneNumberId}
                onChange={(e) => setWaPhoneNumberId(e.target.value)}
                className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg font-mono text-[#0F172A]"
              />
            </div>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">
                Approved Template Name
              </label>
              <input
                type="text"
                placeholder="order_status_update"
                value={waTemplateName}
                onChange={(e) => setWaTemplateName(e.target.value)}
                className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg font-mono text-[#0F172A]"
              />
            </div>
            <div>
              <label className="block text-[#475569] font-semibold mb-1">
                Template Language Code
              </label>
              <input
                type="text"
                placeholder="en"
                value={waTemplateLanguage}
                onChange={(e) => setWaTemplateLanguage(e.target.value)}
                className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg font-mono text-[#0F172A]"
              />
            </div>
          </div>

          <p className="text-[11px] text-[#64748B]">
            Add <code className="bg-[#F1F5F9] px-1 py-0.5 rounded">WHATSAPP_ACCESS_TOKEN</code> and{' '}
            <code className="bg-[#F1F5F9] px-1 py-0.5 rounded">WHATSAPP_PHONE_NUMBER_ID</code> in{' '}
            <code className="bg-[#F1F5F9] px-1 py-0.5 rounded">.env.local</code> / Hostinger environment variables. When using Meta Templates, pass body variables{' '}
            <code className="bg-[#F1F5F9] px-1 py-0.5 rounded">{'{{1}}'} Name</code>,{' '}
            <code className="bg-[#F1F5F9] px-1 py-0.5 rounded">{'{{2}}'} Order #</code>,{' '}
            <code className="bg-[#F1F5F9] px-1 py-0.5 rounded">{'{{3}}'} Status</code>, and{' '}
            <code className="bg-[#F1F5F9] px-1 py-0.5 rounded">{'{{4}}'} Tracking</code>.
          </p>
        </div>
      </form>
    </div>
  );
}
