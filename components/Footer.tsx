import React from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, Sparkles, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-amber-600 text-stone-950 rounded-full">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="font-serif text-lg font-bold tracking-wide text-stone-100">
                AuraGlow
              </span>
            </div>
            <p className="text-sm text-stone-400 font-light leading-relaxed">
              Crafting cozy moments with hand-poured, clean-burning soy candles, tailored to reflect your unique style or curated in gorgeous gift pairings.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-stone-100 uppercase tracking-wider mb-4">Shop Directory</h3>
            <ul className="space-y-2 text-sm text-stone-400">
              <li>
                <Link href="/gift-boxes" className="hover:text-amber-500 transition-colors">Gift Boxes</Link>
              </li>
              <li>
                <Link href="/candles" className="hover:text-amber-500 transition-colors">Base Candles</Link>
              </li>
              <li>
                <Link href="/candle-colors" className="hover:text-amber-500 transition-colors">Candle Colors</Link>
              </li>
              <li>
                <Link href="/candle-scents" className="hover:text-amber-500 transition-colors">Fragrances & Scents</Link>
              </li>
              <li>
                <Link href="/combos" className="hover:text-amber-500 transition-colors">Pre-made Gift Sets</Link>
              </li>
              <li>
                <Link href="/build" className="text-amber-400 hover:text-amber-500 font-semibold transition-colors">Custom Gift Builder</Link>
              </li>
            </ul>
          </div>

          {/* Business Policies */}
          <div>
            <h3 className="text-sm font-semibold text-stone-100 uppercase tracking-wider mb-4">Customer Care</h3>
            <ul className="space-y-2 text-sm text-stone-400">
              <li>
                <span className="hover:text-stone-300 cursor-pointer">Shipping & Deliveries</span>
              </li>
              <li>
                <span className="hover:text-stone-300 cursor-pointer">Return & Exchange Policy</span>
              </li>
              <li>
                <span className="hover:text-stone-300 cursor-pointer">Candle Care Guide</span>
              </li>
              <li>
                <span className="hover:text-stone-300 cursor-pointer">FAQ Support</span>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-amber-500 transition-colors text-xs text-stone-500 font-medium block mt-4">Administrative Access</Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-stone-100 uppercase tracking-wider mb-4">Get In Touch</h3>
            <ul className="space-y-3 text-sm text-stone-400">
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-amber-500 flex-shrink-0" />
                <span>123 Glow Lane, Fragrance Valley, NY</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-amber-500 flex-shrink-0" />
                <span>+1 (800) 555-GLOW</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-amber-500 flex-shrink-0" />
                <span>support@auraglowshop.com</span>
              </li>
            </ul>
          </div>
        </div>

        <hr className="border-stone-800 my-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-4">
          <p>© {new Date().getFullYear()} AuraGlow Inc. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Made with <Heart className="h-3 w-3 text-red-500" /> for elegant gifting.
          </p>
        </div>
      </div>
    </footer>
  );
}
