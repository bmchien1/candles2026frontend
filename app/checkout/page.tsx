'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useCartStore } from '../../store/cartStore';
import { getOrCreateSessionId, api } from '../../lib/api';
import { ShieldCheck, ShoppingCart, CheckCircle, MapPin, Truck, HelpCircle } from 'lucide-react';

export default function CheckoutPage() {
  const { cart, fetchCart, clearCartLocal } = useCartStore();

  // Form states
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'ONLINE_PLACEHOLDER'>('COD');

  // Transaction states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [confirmedCode, setConfirmedCode] = useState('');

  useEffect(() => {
    const sessionId = getOrCreateSessionId();
    if (sessionId) {
      fetchCart(sessionId);
    }
  }, [fetchCart]);

  const items = cart?.items || [];
  
  if (items.length === 0 && !orderConfirmed) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <ShoppingCart className="h-12 w-12 text-stone-300 mx-auto" />
        <h2 className="font-serif text-xl font-bold">Your Cart is Empty</h2>
        <p className="text-stone-500 text-xs">You must have items in your cart to proceed to checkout.</p>
        <Link href="/build" className="inline-block px-4 py-2 bg-stone-900 text-white rounded text-xs">
          Go Build a Gift Set
        </Link>
      </div>
    );
  }

  // Calculate prices
  const subtotal = items.reduce((acc, item) => {
    return acc + Number(item.calculatedPrice) * item.quantity;
  }, 0);
  const shipping = subtotal > 50 ? 0 : 5.00;
  const total = subtotal + shipping;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // Basic front-end validations
    if (!customerName.trim() || !customerEmail.trim() || !customerPhone.trim() || !shippingAddress.trim()) {
      setValidationError('Please fill out all required fields.');
      return;
    }

    setIsSubmitting(true);
    const sessionId = getOrCreateSessionId();

    try {
      const response = await api.post('/orders', {
        sessionId,
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        notes: notes || undefined,
        paymentMethod,
      });

      const { orderCode } = response.data;
      setConfirmedCode(orderCode);
      setOrderConfirmed(true);
      clearCartLocal(); // Clear local state
    } catch (err: any) {
      setValidationError(err.response?.data?.error || 'An error occurred during guest checkout. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // SUCCESS SCREEN
  if (orderConfirmed) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-8 bg-white border border-[#eaddcd] rounded-2xl p-8 my-12 shadow-sm">
        <div className="space-y-3">
          <CheckCircle className="h-16 w-16 text-emerald-600 mx-auto animate-bounce" />
          <h1 className="font-serif text-3xl font-bold text-stone-900">Thank You for Your Order!</h1>
          <p className="text-stone-600 text-sm font-light leading-relaxed">
            Your guest order has been placed successfully and is currently being processed.
          </p>
        </div>

        <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-6 space-y-3 max-w-md mx-auto">
          <span className="text-xs uppercase text-amber-900 font-bold block tracking-wider">Your Order Reference Code</span>
          <span className="font-mono text-2xl font-bold tracking-widest text-amber-900 select-all block">
            {confirmedCode}
          </span>
          <p className="text-[11px] text-amber-700 leading-normal font-light">
            Please write down this code. You can look up your guest order status at any time using your **email address** and **phone number**.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
          <Link
            href="/lookup"
            className="px-6 py-3 bg-stone-900 text-stone-50 rounded-md font-semibold text-xs hover:bg-stone-850"
          >
            Track Your Order
          </Link>
          <Link
            href="/"
            className="px-6 py-3 border border-stone-300 text-stone-700 rounded-md font-semibold text-xs hover:bg-stone-50"
          >
            Return to Store
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#eaddcd] pb-6">
        <h1 className="font-serif text-3xl font-bold text-stone-900">Guest Checkout</h1>
        <p className="text-stone-500 font-light mt-1 text-sm">
          Provide your shipping details. No customer login required.
        </p>
      </div>

      {validationError && (
        <div className="bg-red-50 border border-red-200 text-red-900 px-4 py-3 rounded-lg text-xs font-semibold max-w-4xl">
          {validationError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Guest details Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-8 bg-white border border-[#eaddcd] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
          <h2 className="font-serif text-lg font-bold text-stone-950 flex items-center gap-2 border-b border-stone-100 pb-3">
            <MapPin className="h-5 w-5 text-amber-700" />
            Shipping Details (Guest)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-600">Full Name *</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="John Doe"
                className="w-full border border-stone-200 bg-white rounded-md p-2.5 text-xs text-stone-850 focus:ring-1 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-600">Email Address *</label>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="johndoe@example.com"
                className="w-full border border-stone-200 bg-white rounded-md p-2.5 text-xs text-stone-850 focus:ring-1 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            {/* Phone Number */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-stone-600">Phone Number *</label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full border border-stone-200 bg-white rounded-md p-2.5 text-xs text-stone-850 focus:ring-1 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            {/* Shipping Address */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-stone-600">Full Shipping Address *</label>
              <textarea
                rows={3}
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Street address, apartment unit, city, state, postal code"
                className="w-full border border-stone-200 bg-white rounded-md p-2.5 text-xs text-stone-850 focus:ring-1 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            {/* Order Notes */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-stone-600">Order Notes (Optional)</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Special delivery instructions or customization reminders..."
                className="w-full border border-stone-200 bg-white rounded-md p-2.5 text-xs text-stone-850 focus:ring-1 focus:ring-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Payment Method Option */}
          <div className="space-y-3 pt-6 border-t border-stone-100">
            <h3 className="font-serif text-base font-bold text-stone-950 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-amber-700" />
              Payment Method Selection
            </h3>

            <div className="space-y-3">
              {/* Cash On Delivery (COD) */}
              <div
                onClick={() => setPaymentMethod('COD')}
                className={`border rounded-xl p-4 flex items-center gap-3 cursor-pointer transition-all ${
                  paymentMethod === 'COD'
                    ? 'border-amber-800 bg-amber-50/50'
                    : 'border-stone-200 bg-white hover:border-amber-700'
                }`}
              >
                <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${paymentMethod === 'COD' ? 'border-amber-800' : 'border-stone-300'}`}>
                  {paymentMethod === 'COD' && <div className="h-2 w-2 rounded-full bg-amber-800" />}
                </div>
                <div>
                  <span className="font-bold text-stone-950 text-xs block">Cash on Delivery (COD)</span>
                  <span className="text-[10px] text-stone-500 font-light">Pay with cash upon package receipt.</span>
                </div>
              </div>

              {/* Online Payment Placeholder */}
              <div
                onClick={() => setPaymentMethod('ONLINE_PLACEHOLDER')}
                className={`border rounded-xl p-4 flex items-center gap-3 cursor-pointer transition-all ${
                  paymentMethod === 'ONLINE_PLACEHOLDER'
                    ? 'border-amber-800 bg-amber-50/50'
                    : 'border-stone-200 bg-white hover:border-amber-700'
                }`}
              >
                <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${paymentMethod === 'ONLINE_PLACEHOLDER' ? 'border-amber-800' : 'border-stone-300'}`}>
                  {paymentMethod === 'ONLINE_PLACEHOLDER' && <div className="h-2 w-2 rounded-full bg-amber-800" />}
                </div>
                <div>
                  <span className="font-bold text-stone-950 text-xs block">Credit Card / Online Payment (Mockup)</span>
                  <span className="text-[10px] text-stone-500 font-light">Secure credit card gateway placeholder. Actual payment skipped in demo.</span>
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-amber-800 text-stone-50 rounded-md font-bold text-xs hover:bg-amber-700 disabled:bg-stone-350 transition-colors shadow-sm"
          >
            {isSubmitting ? 'Processing Guest Order...' : `Place Guest Order - $${total.toFixed(2)}`}
          </button>
        </form>

        {/* Right Column: Order items review Panel */}
        <div className="lg:col-span-4 bg-[#fdfbf9] border border-[#eaddcd] rounded-2xl p-6 space-y-6 shadow-xs sticky top-28">
          <h2 className="font-serif text-lg font-bold text-stone-950 flex items-center gap-1.5">
            <Truck className="h-5 w-5 text-amber-700" />
            Order Summary
          </h2>

          <div className="space-y-3 divide-y divide-stone-100 max-h-60 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.id} className="first:pt-0 pt-3 flex justify-between text-xs items-start">
                <div className="max-w-[70%]">
                  <span className="font-semibold text-stone-900 block truncate">
                    {item.itemType === 'COMBO' ? item.giftCombo?.name : 'Custom Candle Box'}
                  </span>
                  <span className="text-[10px] text-stone-400 font-light block mt-0.5">
                    Qty: {item.quantity} × ${Number(item.calculatedPrice).toFixed(2)}
                  </span>
                </div>
                <span className="font-serif text-stone-850">${(Number(item.calculatedPrice) * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <hr className="border-stone-200" />

          <div className="space-y-2 text-xs text-stone-600">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="font-semibold text-stone-900">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping cost:</span>
              <span className="font-semibold text-stone-900">{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between text-sm font-semibold text-stone-900 pt-2 border-t border-stone-100">
              <span>Grand Total:</span>
              <span className="font-serif text-amber-900">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
