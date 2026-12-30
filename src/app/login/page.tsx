'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Shield, Lock, Mail, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getStorefrontUrl } from '@/lib/storefront-url';

export default function AdminLoginPage() {
  const router = useRouter();
  const { signIn, isAdmin } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const { error, isAdmin: isUserAdmin } = await signIn(email, password);

      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
        return;
      }

      if (!isUserAdmin) {
        setErrorMsg('Access denied. Administrator privileges are required to access this portal.');
        setLoading(false);
        return;
      }

      router.push('/');
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF8F3] px-4 py-12">
      <div className="w-full max-w-md bg-white border border-[#E8E5DD] p-8 shadow-luxury">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block group mb-4">
            <span className="font-serif text-3xl tracking-[0.15em] font-medium text-[#10382D]">
              ZIPAL<span className="text-[#C47750]">.</span>IN
            </span>
          </Link>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#10382D] text-[#FAF8F3] text-xs font-semibold rounded-full mb-2">
            <Shield className="w-3.5 h-3.5 text-[#C47750]" />
            <span>Store Administrator Portal</span>
          </div>

          <p className="text-xs text-[#73776F] max-w-xs mx-auto mt-2">
            Restricted access for Zipal.in single-seller store operations, inventory management, and client fulfillment.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div>
            <label className="block text-[#73776F] font-semibold mb-1">
              Administrator Email
            </label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="admin@zipal.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 pl-10 bg-[#FAF8F3] border border-[#E8E5DD] text-[#242824] focus:outline-none focus:border-[#174C3C]"
              />
              <Mail className="w-4 h-4 text-[#73776F] absolute left-3.5 top-3.5" />
            </div>
          </div>

          <div>
            <label className="block text-[#73776F] font-semibold mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 pl-10 pr-10 bg-[#FAF8F3] border border-[#E8E5DD] text-[#242824] focus:outline-none focus:border-[#174C3C]"
              />
              <Lock className="w-4 h-4 text-[#73776F] absolute left-3.5 top-3.5" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-[#73776F] hover:text-[#242824]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#174C3C] hover:bg-[#10382D] text-white text-xs font-semibold uppercase tracking-widest transition-colors shadow-sm disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-[#E8E5DD] text-center text-xs text-[#73776F] space-y-2">
          <p>
            Public administrator registration is permanently disabled.
          </p>
          <a href={getStorefrontUrl('/')} className="text-[#174C3C] hover:underline block font-semibold">
            &larr; Return to Customer Storefront
          </a>
        </div>
      </div>
    </div>
  );
}
