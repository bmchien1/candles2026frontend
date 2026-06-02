'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { CandleColor } from '../../types';
import { Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function CandleColorsPage() {
  const [colors, setColors] = useState<CandleColor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadColors() {
      try {
        const response = await api.get('/candle-colors');
        setColors(response.data);
      } catch (error) {
        console.error('Error fetching candle colors:', error);
      } finally {
        setLoading(false);
      }
    }
    loadColors();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#eaddcd] pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">Candle Colors</h1>
        <p className="text-stone-500 font-light mt-2 max-w-2xl">
          Beautiful natural wax dyes. Choose an option below during customization to color your hand-poured candle sets.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="bg-stone-100 rounded-xl h-56 animate-pulse"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          {colors.map((color) => (
            <div
              key={color.id}
              className={`bg-white border rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${
                color.isAvailable ? 'border-[#eaddcd]' : 'border-stone-200 opacity-60'
              }`}
            >
              {/* Color Swatch block */}
              <div
                className="aspect-square w-full relative flex items-center justify-center"
                style={{ backgroundColor: color.hexCode }}
              >
                {!color.isAvailable && (
                  <span className="absolute inset-0 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center text-stone-100 font-bold uppercase tracking-wider text-xs">
                    Unavailable
                  </span>
                )}
                
                {/* Contrast check indicator for hex code text inside swatch */}
                <span className="bg-white/80 backdrop-blur-xs px-2.5 py-1 rounded text-xs font-mono font-semibold text-stone-900 shadow-xs border border-stone-200">
                  {color.hexCode}
                </span>
              </div>

              <div className="p-4 space-y-2">
                <h2 className="font-serif font-bold text-sm text-stone-950 flex items-center justify-between">
                  <span>{color.name}</span>
                </h2>
                <p className="text-stone-500 text-[11px] font-light leading-relaxed line-clamp-2">{color.description}</p>
                
                <div className="pt-2">
                  {color.isAvailable ? (
                    <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-medium">Available</span>
                  ) : (
                    <span className="text-[10px] text-red-700 bg-red-50 px-2 py-0.5 rounded font-medium">Unavailable</span>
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
