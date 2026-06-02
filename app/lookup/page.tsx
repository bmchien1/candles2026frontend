'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { api } from '../../lib/api';
import { Order } from '../../types';
import { Search, Package, ArrowRight, ShieldAlert, AlertCircle } from 'lucide-react';

export default function OrderLookupPage() {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setSearched(false);

    try {
      const response = await api.get(`/orders/lookup?email=${encodeURIComponent(email)}&phone=${encodeURIComponent(phone)}`);
      setOrders(response.data);
      setSearched(true);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to search order records. Please double check inputs.');
    } finally {
      setLoading(false);
    }
  };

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

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#eaddcd] pb-6">
        <h1 className="font-serif text-3xl font-bold text-stone-900">Track Your Order</h1>
        <p className="text-stone-500 font-light mt-1 text-sm">
          Enter the email address and phone number used during checkout to view order details and tracking status.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-900 px-4 py-3 rounded-lg flex items-center gap-2 text-xs font-semibold">
          <AlertCircle className="h-4 w-4 text-red-650 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Search form */}
      <form onSubmit={handleLookup} className="bg-white border border-[#eaddcd] rounded-xl p-6 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-stone-600">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="johndoe@example.com"
            className="w-full border border-stone-200 bg-white rounded-md p-2.5 text-xs text-stone-800 focus:ring-1 focus:ring-amber-500 focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-stone-600">Phone Number</label>
          <input
            type="text"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+1 (555) 000-0000"
            className="w-full border border-stone-200 bg-white rounded-md p-2.5 text-xs text-stone-800 focus:ring-1 focus:ring-amber-500 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="sm:col-span-2 py-3 bg-stone-900 text-stone-100 rounded-md font-bold text-xs hover:bg-stone-850 disabled:bg-stone-350 transition-colors flex items-center justify-center gap-1.5 shadow-sm"
        >
          <Search className="h-4 w-4" />
          <span>{loading ? 'Searching...' : 'Track Orders'}</span>
        </button>
      </form>

      {/* Results listing */}
      {searched && (
        <div className="space-y-4">
          <h2 className="font-serif text-lg font-bold text-stone-950">Matching Orders</h2>
          
          {orders.length === 0 ? (
            <div className="text-center py-12 bg-stone-50 border border-stone-200 rounded-xl text-stone-500 text-xs font-light">
              No matching orders found. Please double check that the email and phone number match exactly.
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white border border-[#eaddcd] rounded-xl p-5 hover:border-amber-800 transition-colors flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                >
                  <div className="flex gap-3 items-center">
                    <span className="p-2.5 bg-stone-100 text-stone-600 rounded-lg">
                      <Package className="h-5 w-5" />
                    </span>
                    <div>
                      <span className="font-mono text-sm font-bold text-stone-900 block">{order.orderCode}</span>
                      <span className="text-[10px] text-stone-400 font-light mt-0.5">
                        Placed on {new Date(order.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                    {/* Status Badge */}
                    <span className={`text-[10px] font-bold border px-2.5 py-0.5 rounded-full ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>

                    {/* Total */}
                    <span className="font-serif text-sm font-bold text-amber-900">${Number(order.totalAmount).toFixed(2)}</span>

                    {/* Action link */}
                    <Link
                      href={`/orders/${order.orderCode}?email=${encodeURIComponent(email)}&phone=${encodeURIComponent(phone)}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 hover:text-amber-900"
                    >
                      <span>Details</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
