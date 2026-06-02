'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminStore } from '../../../store/adminStore';
import { Lock, Mail, AlertCircle, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function AdminLoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, isLoading, error, clearError } = useAdminStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Clear errors on mount
  useEffect(() => {
    clearError();
  }, [clearError]);

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated) {
      router.push('/admin/dashboard');
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    const success = await login(email, password);
    if (success) {
      router.push('/admin/dashboard');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-[#faf6f0]">
      <div className="max-w-md w-full bg-white border border-[#eaddcd] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <span className="inline-flex p-3 bg-amber-100 text-amber-800 rounded-full">
            <Lock className="h-6 w-6" />
          </span>
          <h1 className="font-serif text-2xl font-bold text-stone-900">Administrator Access</h1>
          <p className="text-stone-500 text-xs font-light">
            Sign in to manage catalog inventories, edit prices, and process guest orders.
          </p>
        </div>

        {/* Errors */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-900 px-4 py-3 rounded-lg flex items-center gap-2 text-xs font-medium">
            <AlertCircle className="h-4 w-4 text-red-650 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-600 block">Admin Email</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-400">
                <Mail className="h-4 w-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@candles.com"
                className="w-full border border-stone-200 bg-white rounded-md pl-10 pr-3 py-2 text-xs text-stone-850 focus:ring-1 focus:ring-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Password input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-600 block">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-400">
                <Lock className="h-4 w-4" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-stone-200 bg-white rounded-md pl-10 pr-3 py-2 text-xs text-stone-850 focus:ring-1 focus:ring-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-stone-900 text-stone-100 rounded-md font-bold text-xs hover:bg-stone-850 disabled:bg-stone-350 transition-colors shadow-xs"
          >
            {isLoading ? 'Signing In...' : 'Verify Admin Credentials'}
          </button>
        </form>

        <div className="text-center pt-2">
          <Link href="/" className="text-xs text-stone-400 hover:text-amber-800 underline">
            Return to Storefront
          </Link>
        </div>

      </div>
    </div>
  );
}
