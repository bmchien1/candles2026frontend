'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, getOrCreateSessionId } from '../../lib/api';
import { useCartStore } from '../../store/cartStore';
import { GiftBox, Candle, CandleColor, CandleScent, GreetingCard } from '../../types';
import { Gift, Flame, Sparkles, AlertCircle, Check, Trash2, ArrowRight, ArrowLeft } from 'lucide-react';

export default function BuildGiftSetPage() {
  const router = useRouter();

  // Catalog items fetched from API
  const [boxes, setBoxes] = useState<GiftBox[]>([]);
  const [baseCandles, setBaseCandles] = useState<Candle[]>([]);
  const [colors, setColors] = useState<CandleColor[]>([]);
  const [scents, setScents] = useState<CandleScent[]>([]);
  const [cards, setCards] = useState<GreetingCard[]>([]);
  const [loading, setLoading] = useState(true);

  // Configurator states
  const [activeStep, setActiveStep] = useState(1);
  const [selectedBoxId, setSelectedBoxId] = useState<string | null>(null);
  
  // Custom candle selections in the box. Starts with one empty selection.
  const [selectedCandles, setSelectedCandles] = useState<Array<{
    key: string;
    candleId: string | null;
    candleColorId: string | null;
    candleScentId: string | null;
    quantity: number;
  }>>([
    { key: 'candle_0', candleId: null, candleColorId: null, candleScentId: null, quantity: 1 }
  ]);

  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [customCardMessage, setCustomCardMessage] = useState('');
  
  // Cart adding states
  const [isAdding, setIsAdding] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const addCustomSetToCart = useCartStore((state) => state.addCustomSetToCart);

  // Load catalogs on mount
  useEffect(() => {
    async function loadConfiguratorData() {
      try {
        const [boxesRes, candlesRes, colorsRes, scentsRes, cardsRes] = await Promise.all([
          api.get('/gift-boxes'),
          api.get('/candles'),
          api.get('/candle-colors'),
          api.get('/candle-scents'),
          api.get('/greeting-cards'),
        ]);
        setBoxes(boxesRes.data);
        setBaseCandles(candlesRes.data);
        setColors(colorsRes.data);
        setScents(scentsRes.data);
        setCards(cardsRes.data);
      } catch (error) {
        console.error('Error fetching configurator catalog assets:', error);
      } finally {
        setLoading(false);
      }
    }
    loadConfiguratorData();
  }, []);

  // Helper getters
  const selectedBox = boxes.find((b) => b.id === selectedBoxId);
  const selectedCard = cards.find((c) => c.id === selectedCardId);

  // Calculate live total price
  const calculateLivePrice = () => {
    let price = 0;
    if (selectedBox) {
      price += Number(selectedBox.price);
    }
    if (selectedCard) {
      price += Number(selectedCard.price);
    }
    selectedCandles.forEach((c) => {
      const scent = scents.find((s) => s.id === c.candleScentId);
      if (scent) {
        price += Number(scent.price) * c.quantity;
      }
    });
    return price;
  };

  // Stepper handlers
  const addCandleRow = () => {
    const newKey = `candle_${Date.now()}`;
    setSelectedCandles([
      ...selectedCandles,
      { key: newKey, candleId: null, candleColorId: null, candleScentId: null, quantity: 1 }
    ]);
  };

  const removeCandleRow = (key: string) => {
    if (selectedCandles.length === 1) return; // Must have at least 1 row
    setSelectedCandles(selectedCandles.filter((c) => c.key !== key));
  };

  const updateCandleRow = (key: string, field: string, value: any) => {
    setSelectedCandles(
      selectedCandles.map((c) => {
        if (c.key === key) {
          return { ...c, [field]: value };
        }
        return c;
      })
    );
  };

  // Validations
  const validateCurrentState = (): { valid: boolean; error?: string } => {
    // 1. Box container
    if (!selectedBoxId) {
      return { valid: false, error: 'Please select a Gift Box container first' };
    }
    const box = boxes.find((b) => b.id === selectedBoxId);
    if (!box || !box.isAvailable) {
      return { valid: false, error: 'The selected Gift Box is currently unavailable' };
    }

    // 2. Candle rows
    if (selectedCandles.length === 0) {
      return { valid: false, error: 'Please customize at least one candle product for your gift box' };
    }
    for (let i = 0; i < selectedCandles.length; i++) {
      const c = selectedCandles[i];
      const indexDisplay = i + 1;

      if (!c.candleId) {
        return { valid: false, error: `Candle #${indexDisplay}: Please choose a base candle shape` };
      }
      if (!c.candleColorId) {
        return { valid: false, error: `Candle #${indexDisplay}: Please select a color dye` };
      }
      const color = colors.find((col) => col.id === c.candleColorId);
      if (!color || !color.isAvailable) {
        return { valid: false, error: `Candle #${indexDisplay}: The selected color "${color?.name || ''}" is unavailable` };
      }

      if (!c.candleScentId) {
        return { valid: false, error: `Candle #${indexDisplay}: Please select a scent infusion` };
      }
      const scent = scents.find((sce) => sce.id === c.candleScentId);
      if (!scent || !scent.isAvailable) {
        return { valid: false, error: `Candle #${indexDisplay}: The selected scent "${scent?.name || ''}" is unavailable` };
      }

      if (c.quantity <= 0) {
        return { valid: false, error: `Candle #${indexDisplay}: Quantity must be at least 1` };
      }
    }

    // 3. Card details
    if (selectedCardId) {
      const card = cards.find((ca) => ca.id === selectedCardId);
      if (!card || !card.isAvailable) {
        return { valid: false, error: 'The selected Greeting Card is currently unavailable' };
      }
      if (customCardMessage && !card.allowCustomMessage) {
        return { valid: false, error: 'The selected greeting card does not allow custom messages' };
      }
    } else {
      if (customCardMessage.trim()) {
        return { valid: false, error: 'Please select a Greeting Card to include your custom message' };
      }
    }

    return { valid: true };
  };

  const handleNextStep = () => {
    setValidationError(null);
    if (activeStep === 1) {
      if (!selectedBoxId) {
        setValidationError('Please select a gift box before continuing.');
        return;
      }
      const box = boxes.find((b) => b.id === selectedBoxId);
      if (box && !box.isAvailable) {
        setValidationError('Selected box is currently unavailable.');
        return;
      }
      setActiveStep(2);
    } else if (activeStep === 2) {
      // Validate candles
      for (const c of selectedCandles) {
        if (!c.candleId || !c.candleColorId || !c.candleScentId) {
          setValidationError('Please complete the shape, color, and scent configurations for all candles.');
          return;
        }
      }
      setActiveStep(3);
    } else if (activeStep === 3) {
      // Validate greeting card custom message
      if (selectedCardId) {
        const card = cards.find((c) => c.id === selectedCardId);
        if (customCardMessage && card && !card.allowCustomMessage) {
          setValidationError('This card style does not support custom messages.');
          return;
        }
      }
      setActiveStep(4);
    }
  };

  const handlePrevStep = () => {
    setValidationError(null);
    setActiveStep(Math.max(1, activeStep - 1));
  };

  const handleAddToCart = async () => {
    setValidationError(null);
    const validation = validateCurrentState();
    if (!validation.valid) {
      setValidationError(validation.error || 'Validation failed');
      return;
    }

    setIsAdding(true);
    const sessionId = getOrCreateSessionId();

    // Map configuration to expected API structure
    const payload = {
      giftBoxId: selectedBoxId!,
      greetingCardId: selectedCardId || null,
      customCardMessage: customCardMessage || null,
      candles: selectedCandles.map((c) => ({
        candleId: c.candleId!,
        candleColorId: c.candleColorId!,
        candleScentId: c.candleScentId!,
        quantity: c.quantity,
      })),
      quantity: 1,
    };

    const success = await addCustomSetToCart(sessionId, payload);
    setIsAdding(false);

    if (success) {
      setSuccessMsg(true);
      setTimeout(() => {
        setSuccessMsg(false);
        router.push('/cart');
      }, 2000);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <p className="text-stone-500 animate-pulse">Loading Custom Configurator assets...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="border-b border-[#eaddcd] pb-6 mb-8">
        <h1 className="font-serif text-3xl font-bold text-stone-900">Custom Gift Set Builder</h1>
        <p className="text-stone-500 font-light mt-1 text-sm">
          Design your perfect pairing. Follow the steps below to configure your custom gift box.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Configurator Steps */}
        <div className="lg:col-span-8 bg-white border border-[#eaddcd] rounded-2xl p-6 sm:p-8 space-y-8 shadow-xs">
          
          {/* Progress Indicator */}
          <div className="flex items-center justify-between text-xs font-semibold text-stone-400">
            <span className={activeStep >= 1 ? 'text-amber-800 font-bold' : ''}>1. Gift Box</span>
            <ArrowRight className="h-3 w-3 text-stone-300" />
            <span className={activeStep >= 2 ? 'text-amber-800 font-bold' : ''}>2. Customize Candles</span>
            <ArrowRight className="h-3 w-3 text-stone-300" />
            <span className={activeStep >= 3 ? 'text-amber-800 font-bold' : ''}>3. Add Card</span>
            <ArrowRight className="h-3 w-3 text-stone-300" />
            <span className={activeStep >= 4 ? 'text-amber-800 font-bold' : ''}>4. Review & Cart</span>
          </div>

          <hr className="border-stone-100" />

          {/* Validation Banner */}
          {validationError && (
            <div className="bg-red-50 border border-red-200 text-red-900 px-4 py-3 rounded-lg flex items-center gap-2 text-xs font-medium">
              <AlertCircle className="h-4 w-4 text-red-650 flex-shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* STEP 1: Select Box container */}
          {activeStep === 1 && (
            <div className="space-y-6">
              <h2 className="font-serif text-xl font-bold text-stone-950 flex items-center gap-2">
                <Gift className="h-5 w-5 text-amber-700" />
                Select Your Gift Box Container
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {boxes.map((box) => (
                  <div
                    key={box.id}
                    onClick={() => box.isAvailable && setSelectedBoxId(box.id)}
                    className={`border rounded-xl p-4 flex gap-4 cursor-pointer transition-all ${
                      selectedBoxId === box.id
                        ? 'border-amber-800 bg-amber-50/50 ring-1 ring-amber-800'
                        : box.isAvailable
                        ? 'border-stone-200 hover:border-amber-700 bg-white'
                        : 'border-stone-100 bg-stone-50 opacity-40 cursor-not-allowed'
                    }`}
                  >
                    <div className="h-16 w-16 rounded-lg overflow-hidden bg-stone-100 flex-shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={box.imageUrl} alt={box.name} className="h-full w-full object-cover" />
                    </div>
                    
                    <div className="space-y-1 flex-grow flex flex-col justify-between">
                      <div>
                        <h3 className="font-serif text-sm font-bold text-stone-950 flex items-center justify-between">
                          <span>{box.name}</span>
                          {!box.isAvailable && <span className="text-[9px] text-red-700 uppercase bg-red-50 px-1.5 py-0.5 rounded font-bold font-sans">Unavailable</span>}
                        </h3>
                        <p className="text-stone-500 text-[10px] font-light line-clamp-2 leading-relaxed">{box.description}</p>
                      </div>
                      <span className="font-serif text-xs font-bold text-amber-900">${Number(box.price).toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: Customize Candles */}
          {activeStep === 2 && (
            <div className="space-y-6">
              <h2 className="font-serif text-xl font-bold text-stone-950 flex items-center gap-2">
                <Flame className="h-5 w-5 text-amber-700" />
                Customize Candle Selections
              </h2>
              
              <div className="space-y-6">
                {selectedCandles.map((row, index) => (
                  <div key={row.key} className="p-5 border border-stone-200 rounded-xl bg-stone-50/50 space-y-4 relative">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-900 uppercase tracking-wide">Candle #{index + 1}</span>
                      {selectedCandles.length > 1 && (
                        <button
                          onClick={() => removeCandleRow(row.key)}
                          className="text-stone-400 hover:text-red-650 p-1 rounded"
                          title="Remove Candle"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Shape selection */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-bold text-stone-400">Shape</label>
                        <select
                          value={row.candleId || ''}
                          onChange={(e) => updateCandleRow(row.key, 'candleId', e.target.value || null)}
                          className="w-full border border-stone-200 bg-white rounded-md p-2 text-xs text-stone-800"
                        >
                          <option value="">-- Select Shape --</option>
                          {baseCandles.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      </div>

                      {/* Color selection */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-bold text-stone-400">Color Dye</label>
                        <select
                          value={row.candleColorId || ''}
                          onChange={(e) => updateCandleRow(row.key, 'candleColorId', e.target.value || null)}
                          className="w-full border border-stone-200 bg-white rounded-md p-2 text-xs text-stone-800"
                        >
                          <option value="">-- Select Color --</option>
                          {colors.map((c) => (
                            <option key={c.id} value={c.id} disabled={!c.isAvailable}>
                              {c.name} {!c.isAvailable ? '(Unavailable)' : ''}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Scent selection */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-bold text-stone-400">Scent Infusion</label>
                        <select
                          value={row.candleScentId || ''}
                          onChange={(e) => updateCandleRow(row.key, 'candleScentId', e.target.value || null)}
                          className="w-full border border-stone-200 bg-white rounded-md p-2 text-xs text-stone-800"
                        >
                          <option value="">-- Select Scent --</option>
                          {scents.map((s) => (
                            <option key={s.id} value={s.id} disabled={!s.isAvailable}>
                              {s.name} (+${Number(s.price).toFixed(2)}) {!s.isAvailable ? '(Unavailable)' : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Quantity */}
                    <div className="flex justify-end items-center gap-3">
                      <span className="text-xs text-stone-500 font-light">Quantity:</span>
                      <div className="flex items-center border border-stone-200 bg-white rounded-md h-8 text-xs">
                        <button
                          onClick={() => updateCandleRow(row.key, 'quantity', Math.max(1, row.quantity - 1))}
                          className="px-2 text-stone-500 hover:text-amber-800 font-bold"
                        >
                          -
                        </button>
                        <span className="px-3 text-stone-900 font-bold">{row.quantity}</span>
                        <button
                          onClick={() => updateCandleRow(row.key, 'quantity', row.quantity + 1)}
                          className="px-2 text-stone-500 hover:text-amber-800 font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={addCandleRow}
                className="w-full py-2.5 border border-dashed border-amber-800 text-amber-800 rounded-xl text-xs font-semibold bg-amber-50/10 hover:bg-amber-50/30 transition-colors"
              >
                + Add Another Candle to Box
              </button>
            </div>
          )}

          {/* STEP 3: Add Greeting Card */}
          {activeStep === 3 && (
            <div className="space-y-6">
              <h2 className="font-serif text-xl font-bold text-stone-950 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-700" />
                Add an Optional Greeting Card
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* No card option */}
                <div
                  onClick={() => {
                    setSelectedCardId(null);
                    setCustomCardMessage('');
                  }}
                  className={`border rounded-xl p-4 flex gap-4 cursor-pointer transition-all items-center ${
                    selectedCardId === null
                      ? 'border-amber-800 bg-amber-50/50 ring-1 ring-amber-800'
                      : 'border-stone-200 hover:border-amber-700 bg-white'
                  }`}
                >
                  <div className="h-12 w-12 rounded-lg bg-stone-100 flex items-center justify-center flex-shrink-0 border border-stone-200">
                    <span className="text-stone-400 font-serif text-xs">None</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-stone-950 text-sm">No Greeting Card</h3>
                    <p className="text-stone-500 text-[10px] font-light leading-relaxed">No card will be included with your gift.</p>
                  </div>
                </div>

                {/* Greeting cards mapping */}
                {cards.map((card) => (
                  <div
                    key={card.id}
                    onClick={() => card.isAvailable && setSelectedCardId(card.id)}
                    className={`border rounded-xl p-4 flex gap-4 cursor-pointer transition-all ${
                      selectedCardId === card.id
                        ? 'border-amber-800 bg-amber-50/50 ring-1 ring-amber-800'
                        : card.isAvailable
                        ? 'border-stone-200 hover:border-amber-700 bg-white'
                        : 'border-stone-100 bg-stone-50 opacity-40 cursor-not-allowed'
                    }`}
                  >
                    <div className="h-16 w-16 rounded-lg overflow-hidden bg-stone-100 flex-shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={card.imageUrl} alt={card.name} className="h-full w-full object-cover" />
                    </div>
                    
                    <div className="space-y-1 flex-grow flex flex-col justify-between">
                      <div>
                        <h3 className="font-serif text-sm font-bold text-stone-950 flex items-center justify-between">
                          <span>{card.name}</span>
                          {!card.isAvailable && <span className="text-[9px] text-red-700 uppercase bg-red-50 px-1.5 py-0.5 rounded font-bold font-sans">Unavailable</span>}
                        </h3>
                        <p className="text-stone-500 text-[10px] font-light line-clamp-2 leading-relaxed">{card.description}</p>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-serif text-xs font-bold text-amber-900">${Number(card.price).toFixed(2)}</span>
                        <span className="text-[9px] text-stone-400 font-light font-sans">
                          {card.allowCustomMessage ? 'Custom Message Allowed' : 'Printed Standard Only'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Custom message field if card selected allows it */}
              {selectedCard && (
                <div className="space-y-2 pt-4 border-t border-stone-100">
                  <label className="block text-xs font-bold text-stone-600">
                    Custom Message on Card {selectedCard.allowCustomMessage ? '(Optional)' : '(Not Supported)'}
                  </label>
                  
                  {selectedCard.allowCustomMessage ? (
                    <textarea
                      rows={3}
                      value={customCardMessage}
                      onChange={(e) => setCustomCardMessage(e.target.value)}
                      placeholder="Write your beautiful card message here..."
                      className="w-full border border-stone-200 bg-white rounded-md p-3 text-xs text-stone-850 focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      maxLength={500}
                    />
                  ) : (
                    <p className="text-xs text-stone-400 italic bg-stone-50 p-3 rounded-lg border border-stone-250">
                      This card comes pre-printed with standard blessings and does not allow custom messages.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* STEP 4: Review and Add to Cart */}
          {activeStep === 4 && (
            <div className="space-y-6">
              <h2 className="font-serif text-xl font-bold text-stone-950 flex items-center gap-2">
                <Check className="h-5 w-5 text-amber-700" />
                Review Your Customized Gift Set
              </h2>

              <div className="space-y-4 divide-y divide-stone-100 border border-stone-200 bg-[#fdfbf9] rounded-xl p-6">
                {/* Gift Box Container */}
                <div className="pb-3 flex justify-between items-start">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-stone-400 block">Box style</span>
                    <span className="font-bold text-stone-900 text-sm">{selectedBox?.name}</span>
                  </div>
                  <span className="font-serif text-sm text-stone-700">${Number(selectedBox?.price).toFixed(2)}</span>
                </div>

                {/* Candles list */}
                <div className="py-3 space-y-2">
                  <span className="text-[10px] uppercase font-bold text-stone-400 block">Candle selections</span>
                  {selectedCandles.map((c, index) => {
                    const candleName = baseCandles.find((bc) => bc.id === c.candleId)?.name || 'Custom Candle';
                    const colorName = colors.find((col) => col.id === c.candleColorId)?.name || '';
                    const scent = scents.find((sce) => sce.id === c.candleScentId);
                    return (
                      <div key={c.key} className="flex justify-between items-center text-xs">
                        <div>
                          <span className="font-semibold text-stone-900">
                            #{index + 1} {candleName} × {c.quantity}
                          </span>
                          <span className="text-[10px] text-stone-500 block mt-0.5">
                            Color: {colorName} | Scent: {scent?.name}
                          </span>
                        </div>
                        <span className="font-serif text-stone-600">
                          ${scent ? (Number(scent.price) * c.quantity).toFixed(2) : '0.00'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Greeting card */}
                <div className="py-3 flex justify-between items-start">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-stone-400 block">Greeting Card</span>
                    <span className="font-bold text-stone-900 text-sm">{selectedCard?.name || 'None'}</span>
                    {selectedCard && customCardMessage && (
                      <span className="text-[10px] text-stone-500 italic block mt-1 line-clamp-1">Message: "{customCardMessage}"</span>
                    )}
                  </div>
                  <span className="font-serif text-sm text-stone-700">
                    ${selectedCard ? Number(selectedCard.price).toFixed(2) : '0.00'}
                  </span>
                </div>
              </div>

              {/* Add to Cart validation check notifications */}
              {successMsg && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-3 rounded-lg flex items-center gap-2 text-xs font-semibold">
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span>Success! Added to cart, redirecting...</span>
                </div>
              )}
            </div>
          )}

          {/* Stepper Buttons */}
          <div className="flex justify-between pt-6 border-t border-stone-100">
            {activeStep > 1 ? (
              <button
                onClick={handlePrevStep}
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-stone-300 text-stone-600 rounded-md text-xs font-semibold hover:bg-stone-50 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
            ) : (
              <div /> // Placeholder
            )}

            {activeStep < 4 ? (
              <button
                onClick={handleNextStep}
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-stone-900 text-stone-100 rounded-md text-xs font-semibold hover:bg-stone-850 transition-colors ml-auto"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={handleAddToCart}
                disabled={isAdding}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-amber-800 text-stone-50 rounded-md text-xs font-semibold hover:bg-amber-700 disabled:bg-stone-350 transition-colors ml-auto shadow-sm"
              >
                <span>{isAdding ? 'Validating...' : 'Add Custom Set to Cart'}</span>
                <Sparkles className="h-4 w-4" />
              </button>
            )}
          </div>

        </div>

        {/* Right Column: Live Price Summary Panel */}
        <div className="lg:col-span-4 bg-[#fdfbf9] border border-[#eaddcd] rounded-2xl p-6 space-y-6 sticky top-28 shadow-xs">
          <h2 className="font-serif text-lg font-bold text-stone-950">Live Summary</h2>
          
          <div className="space-y-3 divide-y divide-stone-100 text-xs text-stone-600">
            <div className="flex justify-between pb-2">
              <span>Box Selected:</span>
              <span className="font-semibold text-stone-900">{selectedBox?.name || 'Not selected'}</span>
            </div>
            
            <div className="flex justify-between py-2">
              <span>Candles Configured:</span>
              <span className="font-semibold text-stone-900">
                {selectedCandles.reduce((acc, c) => acc + (c.candleId ? c.quantity : 0), 0)} items
              </span>
            </div>

            <div className="flex justify-between py-2">
              <span>Greeting Card:</span>
              <span className="font-semibold text-stone-900">{selectedCard?.name || 'None'}</span>
            </div>
          </div>

          <hr className="border-stone-200" />

          {/* Pricing display */}
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-semibold text-stone-900">Estimated Total:</span>
            <span className="font-serif text-2xl font-bold text-amber-900">${calculateLivePrice().toFixed(2)}</span>
          </div>

          <p className="text-[10px] text-stone-400 font-light leading-relaxed">
            Prices update dynamically as candle scents, colors, and box accessories are adjusted. Final verification takes place at checkout.
          </p>
        </div>
      </div>
    </div>
  );
}
