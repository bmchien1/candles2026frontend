'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useCartStore } from '../../../store/cartStore';
import { getOrCreateSessionId, api } from '../../../lib/api';
import { GiftCombo } from '../../../types';
import { Gift, ShoppingCart, ArrowLeft, ShieldAlert, Sparkles, Check } from 'lucide-react';
import Link from 'next/link';

export default function ComboDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  
  const [combo, setCombo] = useState<GiftCombo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const addComboToCart = useCartStore((state) => state.addComboToCart);

  useEffect(() => {
    async function loadCombo() {
      try {
        const response = await api.get(`/combos/${id}`);
        setCombo(response.data);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to load combo details');
      } finally {
        setLoading(false);
      }
    }
    if (id) loadCombo();
  }, [id]);

  const handleAddToCart = async () => {
    if (!combo) return;
    setIsAdding(true);
    const sessionId = getOrCreateSessionId();
    const success = await addComboToCart(sessionId, combo.id, quantity);
    setIsAdding(false);

    if (success) {
      setAdded(true);
      setTimeout(() => setAdded(false), 3000);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <p className="text-stone-500 animate-pulse">Loading combo details...</p>
      </div>
    );
  }

  if (error || !combo) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <ShieldAlert className="h-12 w-12 text-red-500 mx-auto" />
        <h2 className="font-serif text-xl font-bold">Failed to load combo</h2>
        <p className="text-stone-500 text-xs">{error || 'The requested gift set could not be found.'}</p>
        <Link href="/combos" className="inline-block px-4 py-2 bg-stone-900 text-white rounded text-xs">
          Return to Combos
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Back button */}
      <div>
        <Link
          href="/combos"
          className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-amber-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Combos</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left column: Combo image */}
        <div className="lg:col-span-5">
          <div className="aspect-square relative rounded-2xl overflow-hidden border border-[#eaddcd] bg-white shadow-md">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={combo.imageUrl}
              alt={combo.name}
              className="object-cover w-full h-full"
            />
          </div>
        </div>

        {/* Right column: Info & Actions */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <div className="flex gap-2">
              <span className="bg-amber-100 text-amber-900 text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                {combo.occasion}
              </span>
              <span className="bg-stone-100 text-stone-700 text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                Pre-assembled combo
              </span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-stone-950">{combo.name}</h1>
            <p className="font-serif text-2xl font-bold text-amber-900">${Number(combo.comboPrice).toFixed(2)}</p>
          </div>

          <p className="text-stone-600 text-sm font-light leading-relaxed">{combo.description}</p>

          <hr className="border-stone-200" />

          {/* Included parts details */}
          <div className="space-y-4">
            <h3 className="font-serif font-bold text-sm uppercase tracking-wider text-stone-400">What's Included</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Gift Box details */}
              <div className="p-4 bg-white border border-[#eaddcd] rounded-xl flex gap-3">
                <Gift className="h-5 w-5 text-amber-700 flex-shrink-0" />
                <div className="space-y-1">
                  <span className="text-[10px] uppercase text-stone-400 font-bold block">Gift Box Container</span>
                  <span className="font-bold text-stone-900 text-sm">{combo.includedGiftBox.name}</span>
                </div>
              </div>

              {/* Greeting Card details (if any) */}
              {combo.includedGreetingCard && (
                <div className="p-4 bg-white border border-[#eaddcd] rounded-xl flex gap-3">
                  <Sparkles className="h-5 w-5 text-amber-700 flex-shrink-0" />
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase text-stone-400 font-bold block">Greeting Card Included</span>
                    <span className="font-bold text-stone-900 text-sm">{combo.includedGreetingCard.name}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Candle Customizations details */}
            <div className="p-4 bg-white border border-[#eaddcd] rounded-xl space-y-3">
              <span className="text-[10px] uppercase text-stone-400 font-bold block">Customized Candle Products</span>
              <div className="divide-y divide-stone-100">
                {combo.candles.map((cc) => (
                  <div key={cc.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-stone-950 text-sm">{cc.candle.name}</span>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-stone-500">
                        <div className="flex items-center gap-1">
                          <span className="h-2.5 w-2.5 rounded-full border border-stone-300" style={{ backgroundColor: cc.candleColor.hexCode }} />
                          <span>Color: {cc.candleColor.name}</span>
                        </div>
                        <span>•</span>
                        <span>Scent: {cc.candleScent.name} ({cc.candleScent.scentNotes})</span>
                      </div>
                    </div>
                    <span className="text-xs bg-stone-100 text-stone-700 px-2 py-1 rounded font-bold">Qty: {cc.quantity}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <hr className="border-stone-200" />

          {/* Add to Cart controller */}
          <div className="flex flex-wrap items-center gap-4">
            {combo.isAvailable ? (
              <>
                {/* Quantity input */}
                <div className="flex items-center border border-[#eaddcd] bg-white rounded-md h-12">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 text-stone-500 hover:text-amber-800 font-bold h-full border-r border-[#eaddcd]"
                  >
                    -
                  </button>
                  <span className="px-6 text-stone-900 font-bold text-sm">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-4 text-stone-500 hover:text-amber-800 font-bold h-full border-l border-[#eaddcd]"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={isAdding}
                  className="flex-grow inline-flex items-center justify-center gap-2 h-12 px-6 bg-amber-800 text-stone-50 rounded-md font-bold hover:bg-amber-700 disabled:bg-stone-350 transition-colors"
                >
                  <ShoppingCart className="h-5 w-5" />
                  <span>{isAdding ? 'Adding...' : 'Add Set to Cart'}</span>
                </button>
              </>
            ) : (
              <div className="w-full bg-stone-100 border border-stone-200 text-stone-500 py-3 text-center rounded-md font-bold">
                This combo is currently unavailable
              </div>
            )}
          </div>

          {/* Success toast notification */}
          {added && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-3 rounded-lg flex items-center gap-2 text-xs font-semibold">
              <Check className="h-4 w-4 text-emerald-600" />
              <span>Successfully added to your cart!</span>
              <Link href="/cart" className="underline hover:text-emerald-950 ml-auto">
                Go to Cart
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
