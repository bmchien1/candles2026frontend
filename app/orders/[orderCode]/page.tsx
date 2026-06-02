'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { api } from '../../../lib/api';
import { Order } from '../../../types';
import { ShieldAlert, ArrowLeft, Package, User, MapPin, Calendar, Clock, CreditCard, Flame, Gift, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function OrderDetailPage() {
  const { orderCode } = useParams() as { orderCode: string };
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';
  const phone = searchParams.get('phone') || '';

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadOrder() {
      try {
        const response = await api.get(
          `/orders/detail/${orderCode}?email=${encodeURIComponent(email)}&phone=${encodeURIComponent(phone)}`
        );
        setOrder(response.data);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to retrieve order details. Access denied.');
      } finally {
        setLoading(false);
      }
    }
    if (orderCode && (email || phone)) {
      loadOrder();
    } else {
      setError('Missing credentials to verify order access.');
      setLoading(false);
    }
  }, [orderCode, email, phone]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-amber-100 text-amber-900 border-amber-200';
      case 'CONFIRMED': return 'bg-blue-100 text-blue-900 border-blue-200';
      case 'PREPARING': return 'bg-indigo-100 text-indigo-900 border-indigo-200';
      case 'SHIPPED': return 'bg-purple-100 text-purple-900 border-purple-200';
      case 'DELIVERED': return 'bg-emerald-100 text-emerald-900 border-emerald-200';
      case 'CANCELLED': return 'bg-red-100 text-red-900 border-red-200';
      default: return 'bg-stone-100 text-stone-900 border-stone-200';
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <p className="text-stone-500 animate-pulse">Loading order details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <ShieldAlert className="h-12 w-12 text-red-500 mx-auto" />
        <h2 className="font-serif text-xl font-bold">Access Denied</h2>
        <p className="text-stone-500 text-xs">{error || 'The requested order details could not be found or you are not authorized to view them.'}</p>
        <Link href="/lookup" className="inline-block px-4 py-2 bg-stone-900 text-white rounded text-xs">
          Return to Tracker
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Back to Lookup */}
      <div>
        <Link
          href={`/lookup?email=${encodeURIComponent(email)}&phone=${encodeURIComponent(phone)}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-amber-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Order List</span>
        </Link>
      </div>

      {/* Header card info */}
      <div className="bg-white border border-[#eaddcd] rounded-2xl p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <span className="text-xs text-stone-400 font-bold uppercase tracking-wider block">Order Tracking detail</span>
          <h1 className="font-serif text-2xl font-bold text-stone-950 flex items-center gap-2">
            Order Reference: <span className="font-mono text-amber-900">{order.orderCode}</span>
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-stone-500">
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              Placed on {new Date(order.createdAt).toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className={`text-xs font-bold border px-3 py-1 rounded-full ${getStatusColor(order.status)}`}>
            Status: {order.status}
          </span>
          <span className="font-serif text-xl font-bold text-amber-900">${Number(order.totalAmount).toFixed(2)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: List of items ordered */}
        <div className="lg:col-span-8 space-y-4">
          <h2 className="font-serif text-lg font-bold text-stone-950 flex items-center gap-2">
            <Package className="h-5 w-5 text-amber-700" />
            Items Ordered
          </h2>

          {order.items?.map((item) => (
            <div key={item.id} className="bg-white border border-[#eaddcd] rounded-xl p-5 shadow-xs space-y-4">
              <div className="flex justify-between items-start border-b border-stone-100 pb-3">
                <div>
                  <h3 className="font-serif font-bold text-stone-950 text-sm">
                    {item.itemType === 'COMBO' ? 'Curated Gift Combo Set' : 'Custom Built Gift Box'}
                  </h3>
                  <span className="text-[9px] uppercase font-bold text-stone-400 block mt-1 tracking-wider">
                    {item.itemType === 'COMBO' ? 'Pre-assembled Pairing' : 'Tailored Set'}
                  </span>
                </div>
                
                <div className="text-right">
                  <span className="text-xs text-stone-500 font-bold block">Qty: {item.quantity}</span>
                  <span className="font-serif text-sm text-amber-900 font-bold mt-1 block">
                    Total: ${(Number(item.unitPrice) * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Constituents snapshot list */}
              <div className="text-xs space-y-3 bg-stone-50/50 p-4 rounded-lg border border-stone-200/50">
                {/* Box Container */}
                <div className="flex gap-2 items-start">
                  <Gift className="h-4 w-4 text-amber-700 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-stone-900">Container Box style:</span>
                    <span className="pl-1.5 text-stone-700">{item.giftBoxSnapshot.name}</span>
                  </div>
                </div>

                {/* Greeting card */}
                {item.greetingCardSnapshot && (
                  <div className="flex gap-2 items-start">
                    <Sparkles className="h-4 w-4 text-amber-700 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-stone-900">Greeting Card:</span>
                      <span className="pl-1.5 text-stone-700">{item.greetingCardSnapshot.name}</span>
                      {item.customCardMessage && (
                        <span className="italic block mt-1 text-[11px] text-stone-400 bg-white p-2 rounded border border-stone-100">
                          Message: "{item.customCardMessage}"
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Customized Candles */}
                <div className="space-y-2 border-t border-stone-200 pt-2 mt-2">
                  <span className="text-[10px] uppercase font-bold text-stone-400 block">Candle Customizations</span>
                  
                  {item.candlesSnapshot.map((c, i) => (
                    <div key={i} className="flex gap-2 items-start pl-1 text-[11px]">
                      <Flame className="h-3.5 w-3.5 text-amber-750 flex-shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <span className="font-bold text-stone-850">
                          Candle #{i + 1} ({c.candleName}) × {c.quantity}
                        </span>
                        <div className="text-stone-500 text-[10px]">
                          <span>Color: {c.colorName} ({c.hexCode})</span>
                          <span className="px-1.5">•</span>
                          <span>Scent: {c.scentName} ({c.scentNotes})</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          ))}
        </div>

        {/* Right Column: Customer Shipping & Billing details */}
        <div className="lg:col-span-4 bg-[#fdfbf9] border border-[#eaddcd] rounded-2xl p-6 space-y-6 shadow-xs sticky top-28">
          <h2 className="font-serif text-lg font-bold text-stone-950 border-b border-stone-200 pb-2">
            Delivery Info
          </h2>

          <div className="space-y-4 text-xs text-stone-600">
            {/* Customer name */}
            <div className="flex gap-2 items-start">
              <User className="h-4 w-4 text-stone-400 flex-shrink-0" />
              <div>
                <span className="font-bold text-stone-900 block">Customer (Guest)</span>
                <span className="block mt-0.5 text-stone-700">{order.customerName}</span>
                <span className="block text-stone-500 font-mono mt-0.5">{order.customerEmail}</span>
                <span className="block text-stone-500 mt-0.5">{order.customerPhone}</span>
              </div>
            </div>

            {/* Shipping address */}
            <div className="flex gap-2 items-start border-t border-stone-100 pt-3">
              <MapPin className="h-4 w-4 text-stone-400 flex-shrink-0" />
              <div>
                <span className="font-bold text-stone-900 block">Shipping Address</span>
                <span className="block mt-0.5 text-stone-700 leading-normal whitespace-pre-line">{order.shippingAddress}</span>
              </div>
            </div>

            {/* Payment method */}
            <div className="flex gap-2 items-start border-t border-stone-100 pt-3">
              <CreditCard className="h-4 w-4 text-stone-400 flex-shrink-0" />
              <div>
                <span className="font-bold text-stone-900 block">Payment Method</span>
                <span className="block mt-0.5 text-stone-700">
                  {order.paymentMethod === 'COD' ? 'Cash on Delivery (COD)' : 'Online Payment (Placeholder)'}
                </span>
              </div>
            </div>

            {/* Guest Notes */}
            {order.notes && (
              <div className="border-t border-stone-100 pt-3 space-y-1">
                <span className="font-bold text-stone-900 block">Customer Notes</span>
                <p className="text-[11px] text-stone-500 italic bg-white p-2.5 rounded border border-stone-100">{order.notes}</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
