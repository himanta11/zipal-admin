'use client';

import React, { useState, useEffect } from 'react';
import { Settings, Save, Shield, CheckCircle, AlertCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { SiteSetting } from '@/lib/supabase/types';

export default function AdminSettingsPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<{ text: string; isError?: boolean } | null>(null);

  // Store General
  const [storeName, setStoreName] = useState('Zipal.in');
  const [tagline, setTagline] = useState('The Finest of Assam & Northeast India');
  const [email, setEmail] = useState('care@zipal.in');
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

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const { data } = await supabase.from('site_settings').select('*');
      if (data) {
        data.forEach((s: SiteSetting) => {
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
          }
        });
      }
    } catch (err: any) {
      console.error('Error fetching settings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotification(null);

    try {
      await supabase.from('site_settings').upsert([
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
      ]);

      setNotification({ text: 'Website settings saved and applied to customer storefront!' });
    } catch (err: any) {
      setNotification({ text: err.message, isError: true });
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
      </form>
    </div>
  );
}
