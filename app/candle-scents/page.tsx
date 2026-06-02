'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { CandleScent } from '../../types';
import { Sparkles, Tag } from 'lucide-react';

export default function CandleScentsPage() {
  const [scents, setScents] = useState<CandleScent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadScents() {
      try {
        const response = await api.get('/candle-scents');
        setScents(response.data);
      } catch (error) {
        console.error('Error fetching candle scents:', error);
      } finally {
        setLoading(false);
      }
    }
    loadScents();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#eaddcd] pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">Fragrance & Scent Oils</h1>
        <p className="text-stone-500 font-light mt-2 max-w-2xl">
          Premium natural fragrance oils. Scent pricing varies by complexity and base oil rarity, updating your custom set price in real-time.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-stone-100 rounded-xl h-80 animate-pulse"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {scents.map((scent) => (
            <div
              key={scent.id}
              className={`bg-white border rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${
                scent.isAvailable ? 'border-[#eaddcd]' : 'border-stone-200 opacity-60'
              }`}
            >
              <div className="aspect-video relative bg-stone-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={scent.imageUrl}
                  alt={scent.name}
                  className="object-cover w-full h-full"
                />
                {!scent.isAvailable && (
                  <span className="absolute inset-0 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center text-stone-100 font-bold uppercase tracking-wider text-xs">
                    Unavailable
                  </span>
                )}
              </div>

              <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h2 className="font-serif text-lg font-bold text-stone-950 flex items-center gap-1.5">
                    {scent.name}
                  </h2>
                  
                  {/* Scent notes badge */}
                  <div className="text-[10px] text-amber-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md inline-block">
                    Notes: {scent.scentNotes}
                  </div>

                  <p className="text-stone-500 text-xs font-light leading-relaxed">{scent.description}</p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-stone-100">
                  <span className="font-serif text-base font-bold text-amber-900 flex items-center gap-1">
                    <Tag className="h-4 w-4" />
                    ${Number(scent.price).toFixed(2)}
                  </span>
                  
                  {scent.isAvailable ? (
                    <span className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md font-semibold">
                      In Stock
                    </span>
                  ) : (
                    <span className="text-xs text-stone-500 bg-stone-100 px-2.5 py-1 rounded-md font-semibold">
                      Unavailable
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
