'use client';

import React, { useState } from 'react';
import { UserCheck, Shield, Lock, Save, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { createClient } from '@/lib/supabase/client';

export default function AdminAccountPage() {
  const { user, profile, refreshProfile } = useAuth();
  const supabase = createClient();

  const [fullName, setFullName] = useState(profile?.full_name || 'Store Administrator');
  const [phone, setPhone] = useState(profile?.phone || '+91 98640 12345');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<{ text: string; isError?: boolean } | null>(null);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSaving(true);
    setNotification(null);

    try {
      // 1. Update Profile
      const { error: profErr } = await supabase
        .from('profiles')
        .update({
          full_name: fullName.trim(),
          phone: phone.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      if (profErr) throw profErr;

      // 2. Update Password if provided
      if (newPassword.trim()) {
        const { error: passErr } = await supabase.auth.updateUser({
          password: newPassword.trim(),
        });
        if (passErr) throw passErr;
        setNewPassword('');
      }

      await refreshProfile();
      setNotification({ text: 'Administrator credentials and contact updated successfully.' });
    } catch (err: any) {
      setNotification({ text: err.message, isError: true });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="pb-6 border-b border-[#E2E8F0]">
        <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#0F172A]">
          Admin Account & Credentials
        </h1>
        <p className="text-xs text-[#64748B] mt-1">
          Manage your operator profile, security credentials, and authentication sessions.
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

      <form onSubmit={handleUpdate} className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-4 text-xs">
        <div className="flex items-center gap-2 pb-3 border-b border-[#E2E8F0]">
          <Shield className="w-4 h-4 text-[#C47750]" />
          <span className="font-semibold text-sm text-[#0F172A]">
            Single-Seller Administrator
          </span>
        </div>

        <div>
          <label className="block text-[#475569] font-semibold mb-1">
            Registered Admin Email
          </label>
          <input
            type="email"
            disabled
            value={user?.email || 'admin@zipal.in'}
            className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#64748B] font-mono cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-[#475569] font-semibold mb-1">
            Administrator Full Name
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
          />
        </div>

        <div>
          <label className="block text-[#475569] font-semibold mb-1">
            Emergency Phone Contact
          </label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
          />
        </div>

        <div className="pt-2 border-t border-[#E2E8F0]">
          <label className="block text-[#475569] font-semibold mb-1">
            Change Password (leave blank to keep current)
          </label>
          <input
            type="password"
            placeholder="••••••••••••"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
          />
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 bg-[#174C3C] hover:bg-[#10382D] text-white rounded-lg font-semibold uppercase tracking-wider text-xs flex items-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5 text-[#C47750]" />
            <span>{saving ? 'Updating...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
