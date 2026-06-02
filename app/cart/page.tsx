'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useCartStore } from '../../store/cartStore';
import { getOrCreateSessionId } from '../../lib/api';
import { Trash2, ArrowRight, ShoppingBag, Gift, Flame, Sparkles } from 'lucide-react';

export default function CartPage() {
  const { cart, isLoading, fetchCart, updateQuantity, removeItem } = useCartStore();

  useEffect(() => {
    const sessionId = getOrCreateSessionId();
    if (sessionId) {
      fetchCart(sessionId);
    }
  }, [fetchCart]);

  const items = cart?.items || [];
  
  // Calculate subtotal
  const calculateSubtotal = () => {
    return items.reduce((acc, item) => {
      const price = Number(item.calculatedPrice);
      return acc + price * item.quantity;
    }, 0);
  };

  const subtotal = calculateSubtotal();
  const shipping = subtotal > 50 || subtotal === 0 ? 0 : 5.00; // Free shipping above $50
  const total = subtotal + shipping;

  if (isLoading && !cart) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <p className="text-stone-500 animate-pulse">Loading your cart items...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#eaddcd] pb-6">
        <h1 className="font-serif text-3xl font-bold text-stone-900">Your Shopping Cart</h1>
        <p className="text-stone-500 font-light mt-1 text-sm">
          Review your items and proceed to guest checkout.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-20 bg-white border border-[#eaddcd] rounded-2xl max-w-2xl mx-auto p-8 space-y-6">
          <span className="inline-flex p-4 bg-stone-100 text-stone-400 rounded-full">
            <ShoppingBag className="h-10 w-10" />
          </span>
          <div className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-stone-900">Your cart is empty</h2>
            <p className="text-stone-500 text-sm font-light">Add some of our aromatic candles or design a custom set to get started.</p>
          </div>
          <div className="flex justify-center gap-4 pt-2">
            <Link
              href="/build"
              className="px-6 py-3 bg-amber-800 text-stone-50 rounded-md font-semibold text-xs hover:bg-amber-700 shadow-sm"
            >
              Build Custom Set
            </Link>
            <Link
              href="/combos"
              className="px-6 py-3 border border-stone-300 text-stone-700 rounded-md font-semibold text-xs hover:bg-stone-50"
            >
              Browse Combos
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Cart items list */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#eaddcd] rounded-xl p-5 shadow-xs flex flex-col md:flex-row justify-between gap-6"
              >
                {/* Item visualization info */}
                <div className="flex gap-4 flex-grow">
                  {/* Thumbnail */}
                  <div className="h-20 w-20 rounded-lg overflow-hidden bg-stone-150 flex-shrink-0 border border-stone-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        item.itemType === 'COMBO'
                          ? item.giftCombo?.imageUrl
                          : item.giftBox?.imageUrl || 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=200'
                      }
                      alt="Thumbnail"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* Details */}
                  <div className="space-y-1.5 flex-grow">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h2 className="font-serif text-sm font-bold text-stone-950">
                        {item.itemType === 'COMBO' ? item.giftCombo?.name : 'Custom Designed Gift Box'}
                      </h2>
                      <span className="text-[9px] font-bold font-sans uppercase tracking-wider bg-stone-100 text-stone-600 px-2 py-0.5 rounded">
                        {item.itemType === 'COMBO' ? 'Combo Pack' : 'Custom Set'}
                      </span>
                    </div>

                    {/* constituent details */}
                    {item.itemType === 'COMBO' ? (
                      <p className="text-[11px] text-stone-500 font-light leading-relaxed">
                        Curated set for "{item.giftCombo?.occasion}". Includes {item.giftCombo?.candles.length} customized candles.
                      </p>
                    ) : (
                      <div className="text-[11px] text-stone-500 space-y-1 bg-stone-50 p-2.5 rounded-lg border border-stone-100">
                        <div className="flex items-center gap-1 font-semibold text-stone-800">
                          <Gift className="h-3 w-3 text-amber-700" />
                          <span>Container: {item.giftBox?.name}</span>
                        </div>
                        
                        {item.greetingCard && (
                          <div className="flex items-center gap-1">
                            <Sparkles className="h-3 w-3 text-amber-700" />
                            <span>Card: {item.greetingCard.name}</span>
                            {item.customCardMessage && (
                              <span className="italic block pl-1 text-[10px] text-stone-400">"{item.customCardMessage}"</span>
                            )}
                          </div>
                        )}

                        <div className="space-y-0.5 pt-1 border-t border-stone-200 mt-1">
                          {item.customCandles?.map((cc, i) => (
                            <div key={cc.id} className="flex items-center gap-1.5 text-[10px]">
                              <Flame className="h-2.5 w-2.5 text-amber-700" />
                              <span>
                                Candle #{i + 1} ({cc.candle.name}) × {cc.quantity} • {cc.candleColor.name} • {cc.candleScent.name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Adjust Quantity, Prices and Delete */}
                <div className="flex items-center justify-between md:flex-col md:items-end md:justify-center gap-4 flex-shrink-0 border-t md:border-t-0 pt-4 md:pt-0 border-stone-100">
                  <div className="flex items-center gap-4">
                    {/* Quantity adjuster */}
                    <div className="flex items-center border border-[#eaddcd] bg-white rounded-md h-8 text-xs">
                      <button
                        onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                        className="px-2 text-stone-500 hover:text-amber-800 font-bold"
                      >
                        -
                      </button>
                      <span className="px-3 text-stone-900 font-bold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="px-2 text-stone-500 hover:text-amber-800 font-bold"
                      >
                        +
                      </button>
                    </div>

                    {/* Trash icon */}
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-stone-400 hover:text-red-650 p-1.5 border border-stone-200 rounded-md hover:bg-stone-50"
                      title="Remove Item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Pricing display */}
                  <div className="text-right">
                    <span className="text-xs text-stone-400 block">Unit: ${Number(item.calculatedPrice).toFixed(2)}</span>
                    <span className="font-serif text-sm font-bold text-amber-900 block mt-0.5">
                      Total: ${(Number(item.calculatedPrice) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>

              </div>
            ))}
          </div>

          {/* Right Column: Pricing Cart Summary Panel */}
          <div className="lg:col-span-4 bg-[#fdfbf9] border border-[#eaddcd] rounded-2xl p-6 space-y-6 shadow-xs">
            <h2 className="font-serif text-lg font-bold text-stone-950">Cart Summary</h2>

            <div className="space-y-3 divide-y divide-stone-100 text-xs text-stone-600">
              <div className="flex justify-between pb-2">
                <span>Subtotal:</span>
                <span className="font-semibold text-stone-900">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span>Shipping:</span>
                <span className="font-semibold text-stone-900">
                  {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between py-2 font-semibold text-sm text-stone-900">
                <span>Estimated Total:</span>
                <span className="font-serif text-base text-amber-900">${total.toFixed(2)}</span>
              </div>
            </div>

            <p className="text-[10px] text-stone-400 font-light leading-relaxed">
              Shipping cost is calculated based on order subtotal. Orders above $50.00 qualify for free standard shipping!
            </p>

            <Link
              href="/checkout"
              className="w-full inline-flex items-center justify-center gap-1.5 py-3.5 bg-amber-800 text-stone-50 rounded-md font-bold text-xs hover:bg-amber-700 transition-colors shadow-sm"
            >
              <span>Proceed to Guest Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

        </div>
      )}
    </div>
  );
}
