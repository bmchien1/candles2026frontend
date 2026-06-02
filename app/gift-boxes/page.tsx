'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { GiftBox } from '../../types';
import { Sparkles, Gift } from 'lucide-react';
import Link from 'next/link';

export default function GiftBoxesPage() {
  const [boxes, setBoxes] = useState<GiftBox[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBoxes() {
      try {
        const response = await api.get('/gift-boxes');
        setBoxes(response.data);
      } catch (error) {
        console.error('Error fetching gift boxes:', error);
      } finally {
        setLoading(false);
      }
    }
    loadBoxes();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#eaddcd] pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">Our Gift Boxes</h1>
        <p className="text-stone-500 font-light mt-2 max-w-2xl">
          The foundation of your personalized set. Choose a premium container style that matches the vibe of your custom gift.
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
          {boxes.map((box) => (
            <div
              key={box.id}
              className={`bg-white border rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${
                box.isAvailable ? 'border-[#eaddcd]' : 'border-stone-200 opacity-60'
              }`}
            >
              <div className="aspect-video relative bg-stone-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={box.imageUrl}
                  alt={box.name}
                  className="object-cover w-full h-full"
                />
                {!box.isAvailable && (
                  <span className="absolute inset-0 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center text-stone-100 font-bold uppercase tracking-wider text-xs">
                    Unavailable
                  </span>
                )}
              </div>
              <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h2 className="font-serif text-lg font-bold text-stone-950 flex items-center gap-1.5">
                    <Gift className="h-4 w-4 text-amber-700" />
                    {box.name}
                  </h2>
                  <p className="text-stone-500 text-xs font-light leading-relaxed">{box.description}</p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-stone-100">
                  <span className="font-serif text-base font-bold text-amber-900">
                    ${Number(box.price).toFixed(2)}
                  </span>
                  
                  {box.isAvailable ? (
                    <Link
                      href="/build"
                      className="px-4 py-2 bg-amber-800 text-white rounded-md text-xs font-medium hover:bg-amber-700 transition-colors"
                    >
                      Select in Builder
                    </Link>
                  ) : (
                    <button
                      disabled
                      className="px-4 py-2 bg-stone-200 text-stone-400 rounded-md text-xs font-medium cursor-not-allowed"
                    >
                      Unavailable
                    </button>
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
