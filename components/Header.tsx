'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingCart, Menu, X, Search, Sparkles, UserCheck } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useAdminStore } from '../store/adminStore';
import { getOrCreateSessionId } from '../lib/api';

export default function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const cart = useCartStore((state) => state.cart);
  const fetchCart = useCartStore((state) => state.fetchCart);
  
  const isAuthenticated = useAdminStore((state) => state.isAuthenticated);
  const checkAuth = useAdminStore((state) => state.checkAuth);

  useEffect(() => {
    const sessionId = getOrCreateSessionId();
    if (sessionId) {
      fetchCart(sessionId);
    }
    checkAuth();
  }, [fetchCart, checkAuth]);

  const navItems = [
    { name: 'Gift Boxes', href: '/gift-boxes' },
    { name: 'Candles', href: '/candles' },
    { name: 'Candle Colors', href: '/candle-colors' },
    { name: 'Candle Scents', href: '/candle-scents' },
    { name: 'Gift Combos', href: '/combos' },
  ];

  // Calculate total item count in cart
  const cartItemCount = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;

  return (
    <header className="sticky top-0 z-50 bg-[#faf6f0]/95 backdrop-blur-md border-b border-[#eaddcd] shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center gap-2 group">
              <span className="p-2 bg-amber-800 text-[#faf6f0] rounded-full group-hover:bg-amber-700 transition-colors">
                <Sparkles className="h-5 w-5" />
              </span>
              <span className="font-serif text-xl font-bold tracking-wide text-amber-900">
                AuraGlow <span className="font-sans text-sm font-light text-amber-700 block -mt-1">Candle Gift Shop</span>
              </span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex space-x-6">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`text-sm font-medium transition-colors hover:text-amber-800 ${
                    isActive ? 'text-amber-800 font-semibold underline underline-offset-4 decoration-amber-500' : 'text-stone-700'
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
            
            <Link
              href="/build"
              className={`text-sm font-semibold transition-colors px-3 py-1 bg-amber-800 text-stone-50 rounded-md hover:bg-amber-700 hover:shadow-sm ${
                pathname === '/build' ? 'ring-2 ring-amber-500 bg-amber-700' : ''
              }`}
            >
              Build Your Gift Set
            </Link>
          </nav>

          {/* Right actions (Cart, Lookup, Admin) */}
          <div className="hidden md:flex items-center gap-4">
            <Link
              href="/lookup"
              className="text-stone-700 hover:text-amber-800 text-sm font-medium flex items-center gap-1"
            >
              <Search className="h-4 w-4" />
              <span>Track Order</span>
            </Link>

            {isAuthenticated && (
              <Link
                href="/admin/dashboard"
                className="text-amber-900 bg-amber-100 hover:bg-amber-200 px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1 border border-amber-200"
              >
                <UserCheck className="h-3 w-3" />
                <span>Admin</span>
              </Link>
            )}

            <Link
              href="/cart"
              className="relative p-2 text-stone-700 hover:text-amber-800 transition-colors"
              aria-label="View Cart"
            >
              <ShoppingCart className="h-6 w-6" />
              {cartItemCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-500 bg-[#faf6f0] border border-red-500 rounded-full">
                  {cartItemCount}
                </span>
              )}
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-4">
            <Link href="/cart" className="relative p-2 text-stone-700 hover:text-amber-800">
              <ShoppingCart className="h-6 w-6" />
              {cartItemCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold leading-none text-red-500 bg-[#faf6f0] border border-red-500 rounded-full">
                  {cartItemCount}
                </span>
              )}
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md text-stone-700 hover:text-amber-800 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#faf6f0] border-b border-[#eaddcd] px-4 pt-2 pb-6 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-stone-700 hover:bg-[#f3ede3] hover:text-amber-800"
            >
              {item.name}
            </Link>
          ))}
          <Link
            href="/build"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-center px-3 py-3 rounded-md text-base font-semibold bg-amber-800 text-stone-50 hover:bg-amber-700 mt-4"
          >
            Build Your Gift Set
          </Link>
          <hr className="border-stone-200 my-4" />
          <Link
            href="/lookup"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-md text-base font-medium text-stone-700 hover:bg-[#f3ede3] hover:text-amber-800"
          >
            <Search className="h-4 w-4" />
            <span>Track Order</span>
          </Link>
          {isAuthenticated && (
            <Link
              href="/admin/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-md text-base font-medium text-amber-900 bg-amber-100 hover:bg-amber-200"
            >
              <UserCheck className="h-4 w-4" />
              <span>Admin Panel</span>
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
