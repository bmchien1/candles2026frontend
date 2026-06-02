'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles, Gift, Flame, Heart, Compass } from 'lucide-react';
import { api } from '../lib/api';
import { GiftCombo } from '../types';

export default function HomePage() {
  const [featuredCombos, setFeaturedCombos] = useState<GiftCombo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFeatured() {
      try {
        const response = await api.get('/combos?featured=true');
        setFeaturedCombos(response.data);
      } catch (error) {
        console.error('Error fetching featured combos:', error);
      } finally {
        setLoading(false);
      }
    }
    loadFeatured();
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-[#f5ebe0] overflow-hidden py-24 sm:py-32">
        <div className="absolute inset-0 opacity-15">
          <div className="absolute inset-0 bg-radial-[circle_at_top_right] from-amber-200 to-transparent"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Text details */}
            <div className="lg:col-span-7 space-y-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 border border-amber-200 text-amber-900 rounded-full text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="h-3 w-3 text-amber-700" />
                Handcrafted Soy Candles
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-stone-900 leading-tight">
                Warm Light, Custom Scents, <br />
                <span className="text-amber-800">Perfectly Packaged.</span>
              </h1>
              <p className="text-lg text-stone-600 font-light leading-relaxed max-w-xl">
                Create the ultimate customized candle gift box. Hand-select your favorite box styles, base candle designs, custom color hues, and rich scents to send a truly personalized glow.
              </p>
              <div className="flex flex-wrap gap-4 pt-4">
                <Link
                  href="/build"
                  className="inline-flex items-center justify-center px-6 py-3.5 bg-amber-800 text-stone-50 rounded-md font-semibold hover:bg-amber-700 shadow-md hover:shadow-lg transition-all gap-2"
                >
                  <span>Build Your Gift Set</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/combos"
                  className="inline-flex items-center justify-center px-6 py-3.5 border border-stone-300 text-stone-700 rounded-md font-semibold hover:bg-stone-50 transition-colors"
                >
                  Browse Ready-Made Combos
                </Link>
              </div>
            </div>

            {/* Visual Panel */}
            <div className="lg:col-span-5 relative">
              <div className="aspect-square relative rounded-2xl overflow-hidden shadow-2xl border-4 border-[#faf6f0]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1603006905003-be475563bc59?w=800&auto=format&fit=crop&q=80"
                  alt="Aesthetic Scented Candle Setup"
                  className="object-cover w-full h-full hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-[#faf6f0] border border-[#eaddcd] rounded-xl p-4 shadow-xl flex items-center gap-3">
                <span className="p-3 bg-amber-100 text-amber-800 rounded-lg">
                  <Gift className="h-6 w-6" />
                </span>
                <div>
                  <span className="text-xs text-stone-500 block">Custom Ribbon Packaging</span>
                  <span className="font-semibold text-stone-900 text-sm">Included in every order</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Guide Steps */}
      <section className="py-20 bg-[#faf6f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-16 space-y-4">
            <h2 className="font-serif text-3xl font-bold text-stone-900">How to Create Your Candle Gift</h2>
            <p className="text-stone-500 font-light">Four simple steps to craft a tailored gifting experience that leaves a lasting impression.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="bg-[#fcfaf7] border border-[#f0e6d8] rounded-xl p-6 text-center space-y-4 hover:shadow-md transition-shadow">
              <span className="inline-flex items-center justify-center h-12 w-12 bg-amber-100 text-amber-900 rounded-full font-serif font-bold">1</span>
              <h3 className="font-semibold text-stone-950 text-lg">Pick a Gift Box</h3>
              <p className="text-stone-500 text-sm font-light">Select from clean Kraft, premium rigid Black Gold, or rustic pine crates.</p>
            </div>
            
            <div className="bg-[#fcfaf7] border border-[#f0e6d8] rounded-xl p-6 text-center space-y-4 hover:shadow-md transition-shadow">
              <span className="inline-flex items-center justify-center h-12 w-12 bg-amber-100 text-amber-900 rounded-full font-serif font-bold">2</span>
              <h3 className="font-semibold text-stone-950 text-lg">Select Candles</h3>
              <p className="text-stone-500 text-sm font-light">Pick one or more candle models: Classic glass Jars, Pillar designs, or geometric Bubbles.</p>
            </div>

            <div className="bg-[#fcfaf7] border border-[#f0e6d8] rounded-xl p-6 text-center space-y-4 hover:shadow-md transition-shadow">
              <span className="inline-flex items-center justify-center h-12 w-12 bg-amber-100 text-amber-900 rounded-full font-serif font-bold">3</span>
              <h3 className="font-semibold text-stone-950 text-lg">Customize Scent & Color</h3>
              <p className="text-stone-500 text-sm font-light">Assign an individual dye color and natural scent oil to each chosen candle.</p>
            </div>

            <div className="bg-[#fcfaf7] border border-[#f0e6d8] rounded-xl p-6 text-center space-y-4 hover:shadow-md transition-shadow">
              <span className="inline-flex items-center justify-center h-12 w-12 bg-amber-100 text-amber-900 rounded-full font-serif font-bold">4</span>
              <h3 className="font-semibold text-stone-950 text-lg">Add Card & Message</h3>
              <p className="text-stone-500 text-sm font-light">Add an optional greeting card and write a heartfelt personalized letter.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Combos */}
      <section className="py-20 bg-[#f5efe6] border-y border-[#eaddcd]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-xs text-amber-800 uppercase tracking-widest font-semibold block mb-1">Pre-assembled pairings</span>
              <h2 className="font-serif text-3xl font-bold text-stone-900">Featured Gift Combos</h2>
            </div>
            <Link
              href="/combos"
              className="inline-flex items-center gap-1 text-sm font-medium text-amber-800 hover:text-amber-900 hover:underline"
            >
              <span>View All Combos</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div key={n} className="bg-[#faf6f0] rounded-xl h-96 animate-pulse"></div>
              ))}
            </div>
          ) : featuredCombos.length === 0 ? (
            <p className="text-center text-stone-500">No featured combos available at the moment. Keep scrolling to customize your own!</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featuredCombos.map((combo) => (
                <div
                  key={combo.id}
                  className="bg-[#faf6f0] border border-[#eaddcd] rounded-xl overflow-hidden hover:shadow-lg transition-shadow group flex flex-col justify-between"
                >
                  <div className="relative aspect-video overflow-hidden bg-stone-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={combo.imageUrl}
                      alt={combo.name}
                      className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-3 right-3 bg-amber-800 text-stone-50 text-xs px-2.5 py-1 rounded-full font-medium">
                      {combo.occasion}
                    </span>
                  </div>
                  <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="font-serif font-bold text-lg text-stone-950">{combo.name}</h3>
                      <p className="text-stone-500 text-xs font-light line-clamp-2">{combo.description}</p>
                    </div>
                    
                    <div className="pt-2 flex items-center justify-between">
                      <span className="font-serif text-lg font-bold text-amber-900">${Number(combo.comboPrice).toFixed(2)}</span>
                      <Link
                        href={`/combos/${combo.id}`}
                        className="text-xs px-4 py-2 bg-stone-900 text-stone-100 rounded-md font-medium hover:bg-stone-800"
                      >
                        Select Options
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Customize Banner CTA */}
      <section className="py-24 bg-stone-900 text-stone-100 text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 relative z-10 space-y-6">
          <span className="inline-flex p-3 bg-stone-800 text-amber-400 rounded-full">
            <Gift className="h-8 w-8" />
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold">Uniquely Crafted by You</h2>
          <p className="text-stone-400 font-light leading-relaxed max-w-xl mx-auto text-sm sm:text-base">
            Configure every detail of your candle gift box. Select from our catalog of natural oils, candle structures, and colorful dyes to give a gift that is uniquely personal.
          </p>
          <div className="pt-4">
            <Link
              href="/build"
              className="inline-flex items-center gap-2 px-8 py-4 bg-amber-600 text-stone-950 font-bold rounded-md hover:bg-amber-500 transition-colors shadow-lg"
            >
              <span>Launch Custom Gift Builder</span>
              <Compass className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
