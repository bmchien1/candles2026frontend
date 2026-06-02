'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Candle, CandleColor, CandleScent } from '../../types';
import { Flame, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function CandlesPage() {
  const [candles, setCandles] = useState<Candle[]>([]);
  const [colors, setColors] = useState<CandleColor[]>([]);
  const [scents, setScents] = useState<CandleScent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [candlesRes, colorsRes, scentsRes] = await Promise.all([
          api.get('/candles'),
          api.get('/candle-colors'),
          api.get('/candle-scents'),
        ]);
        setCandles(candlesRes.data);
        // Filter to available colors and scents for display
        setColors(colorsRes.data.filter((c: CandleColor) => c.isAvailable));
        setScents(scentsRes.data.filter((s: CandleScent) => s.isAvailable));
      } catch (error) {
        console.error('Error loading candles catalog details:', error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#eaddcd] pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">Base Candle Shapes</h1>
        <p className="text-stone-500 font-light mt-2 max-w-2xl">
          We hand-pour all candles using soy wax. Each shape below can be customized with your choice of available colors and scents in our Custom Builder.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-stone-100 rounded-xl h-96 animate-pulse"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {candles.map((candle) => (
            <div
              key={candle.id}
              className="bg-white border border-[#eaddcd] rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="aspect-square relative bg-stone-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={candle.imageUrl}
                  alt={candle.name}
                  className="object-cover w-full h-full"
                />
              </div>
              
              <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <h2 className="font-serif text-lg font-bold text-stone-950 flex items-center gap-1.5">
                    <Flame className="h-4 w-4 text-amber-700" />
                    {candle.name}
                  </h2>
                  <p className="text-stone-500 text-xs font-light leading-relaxed">{candle.description}</p>
                  
                  {/* Colors Display */}
                  <div className="space-y-1.5 pt-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-stone-400">Available Colors</span>
                    <div className="flex gap-2">
                      {colors.map((c) => (
                        <div
                          key={c.id}
                          className="group relative h-5 w-5 rounded-full border border-stone-200 cursor-help"
                          style={{ backgroundColor: c.hexCode }}
                          title={c.name}
                        >
                          <span className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-stone-900 text-stone-50 text-[10px] rounded px-1.5 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                            {c.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Scents Display */}
                  <div className="space-y-1.5 pt-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-stone-400">Available Scent Infusions</span>
                    <div className="flex flex-wrap gap-1">
                      {scents.map((s) => (
                        <span
                          key={s.id}
                          className="inline-flex text-[10px] bg-stone-100 text-stone-700 px-2 py-0.5 rounded border border-stone-200"
                        >
                          {s.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-100">
                  <Link
                    href="/build"
                    className="w-full inline-flex items-center justify-center px-4 py-2.5 bg-amber-800 text-white rounded-md text-xs font-medium hover:bg-amber-700 transition-colors"
                  >
                    Customize in Gift Builder
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
