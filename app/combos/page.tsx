'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { GiftCombo } from '../../types';
import { Gift, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function GiftCombosPage() {
  const [combos, setCombos] = useState<GiftCombo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCombos() {
      try {
        const response = await api.get('/combos');
        setCombos(response.data);
      } catch (error) {
        console.error('Error fetching combos:', error);
      } finally {
        setLoading(false);
      }
    }
    loadCombos();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#eaddcd] pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">Pre-Assembled Gift Combos</h1>
          <p className="text-stone-500 font-light mt-2 max-w-2xl">
            Curated combinations put together by our fragrance experts. A quick and beautiful gifting option.
          </p>
        </div>
        <Link
          href="/build"
          className="px-5 py-2.5 bg-amber-800 text-stone-50 rounded-md text-xs font-semibold hover:bg-amber-700 transition-colors shadow-xs"
        >
          Want to Custom Build Instead?
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-stone-100 rounded-xl h-80 animate-pulse"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {combos.map((combo) => (
            <div
              key={combo.id}
              className={`bg-white border rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${
                combo.isAvailable ? 'border-[#eaddcd]' : 'border-stone-200 opacity-60'
              }`}
            >
              <div className="aspect-video relative bg-stone-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={combo.imageUrl}
                  alt={combo.name}
                  className="object-cover w-full h-full"
                />
                {!combo.isAvailable && (
                  <span className="absolute inset-0 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center text-stone-100 font-bold uppercase tracking-wider text-xs">
                    Unavailable
                  </span>
                )}
                
                <span className="absolute top-3 right-3 bg-[#faf6f0] border border-amber-200 text-amber-900 text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider shadow-sm">
                  {combo.occasion}
                </span>
              </div>

              <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h2 className="font-serif text-lg font-bold text-stone-950 flex items-center gap-1.5">
                    <Gift className="h-4 w-4 text-amber-700" />
                    {combo.name}
                  </h2>
                  <p className="text-stone-500 text-xs font-light leading-relaxed line-clamp-3">{combo.description}</p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-stone-100">
                  <span className="font-serif text-base font-bold text-amber-900">
                    ${Number(combo.comboPrice).toFixed(2)}
                  </span>
                  
                  <Link
                    href={`/combos/${combo.id}`}
                    className={`inline-flex items-center gap-1 px-4 py-2 text-xs font-medium rounded-md transition-colors ${
                      combo.isAvailable
                        ? 'bg-stone-900 text-stone-100 hover:bg-stone-850'
                        : 'bg-stone-100 text-stone-400 cursor-not-allowed pointer-events-none'
                    }`}
                  >
                    <span>View Details</span>
                    <ArrowRight className="h-3.5 w-3.5" />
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
