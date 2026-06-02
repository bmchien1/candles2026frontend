'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminStore } from '../../../store/adminStore';
import { api } from '../../../lib/api';
import { Order, GiftBox, Candle, CandleColor, CandleScent, GreetingCard, GiftCombo } from '../../../types';
import {
  LogOut,
  Package,
  Gift,
  Flame,
  Paintbrush,
  Wind,
  CreditCard,
  Plus,
  Trash2,
  Edit3,
  Check,
  AlertCircle,
  Eye,
  Settings,
  Sparkles
} from 'lucide-react';

export default function AdminDashboardPage() {
  const router = useRouter();
  const { admin, checkAuth, logout, isAuthenticated, isLoading: authLoading } = useAdminStore();

  // Dashboard Active Tab
  const [activeTab, setActiveTab] = useState<'orders' | 'boxes' | 'candles' | 'colors' | 'scents' | 'cards' | 'combos'>('orders');

  // Loaded assets
  const [orders, setOrders] = useState<Order[]>([]);
  const [boxes, setBoxes] = useState<GiftBox[]>([]);
  const [candles, setCandles] = useState<Candle[]>([]);
  const [colors, setColors] = useState<CandleColor[]>([]);
  const [scents, setScents] = useState<CandleScent[]>([]);
  const [cards, setCards] = useState<GreetingCard[]>([]);
  const [combos, setCombos] = useState<GiftCombo[]>([]);
  const [loading, setLoading] = useState(true);

  // Error/Success alerts
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form Modals
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null); // holds item being edited
  const [modalType, setModalType] = useState<string>(''); // 'box', 'candle', 'color', 'scent', 'card', 'combo'

  // Order Details Modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Form Fields State
  const [nameField, setNameField] = useState('');
  const [descField, setDescField] = useState('');
  const [urlField, setUrlField] = useState('');
  const [priceField, setPriceField] = useState('0.00');
  const [hexField, setHexField] = useState('#FFFFFF');
  const [notesField, setNotesField] = useState('');
  const [boolField, setBoolField] = useState(true); // isAvailable / allowCustomMessage
  const [featuredField, setFeaturedField] = useState(false); // isFeatured
  const [boxSelection, setBoxSelection] = useState('');
  const [cardSelection, setCardSelection] = useState('');
  const [occasionField, setOccasionField] = useState('');
  
  // Custom candles nested array in Combo CRUD
  const [comboCandlesInput, setComboCandlesInput] = useState<Array<{
    candleId: string;
    candleColorId: string;
    candleScentId: string;
    quantity: number;
  }>>([]);

  // Auth Protection
  useEffect(() => {
    async function verifyAdmin() {
      await checkAuth();
      if (!localStorage.getItem('admin_token')) {
        router.push('/admin/login');
      }
    }
    verifyAdmin();
  }, [checkAuth, router]);

  // Load resources based on active tab
  useEffect(() => {
    if (!isAuthenticated) return;
    loadTabAssets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, isAuthenticated]);

  async function loadTabAssets() {
    setLoading(true);
    setErrorMsg(null);
    try {
      if (activeTab === 'orders') {
        const res = await api.get('/admin/orders');
        setOrders(res.data);
      } else if (activeTab === 'boxes') {
        const res = await api.get('/gift-boxes');
        setBoxes(res.data);
      } else if (activeTab === 'candles') {
        const res = await api.get('/candles');
        setCandles(res.data);
      } else if (activeTab === 'colors') {
        const res = await api.get('/candle-colors');
        setColors(res.data);
      } else if (activeTab === 'scents') {
        const res = await api.get('/candle-scents');
        setScents(res.data);
      } else if (activeTab === 'cards') {
        const res = await api.get('/greeting-cards');
        setCards(res.data);
      } else if (activeTab === 'combos') {
        const res = await api.get('/combos');
        setCombos(res.data);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Failed to fetch catalog entries');
    } finally {
      setLoading(false);
    }
  }

  // --- CRUD Actions ---

  // Order Status update
  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      await api.patch(`/admin/orders/${orderId}/status`, { status });
      setSuccessMsg('Order status updated successfully');
      setTimeout(() => setSuccessMsg(null), 3000);
      loadTabAssets();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Failed to update order status');
    }
  };

  // Delete Action
  const handleDeleteItem = async (id: string, type: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      await api.delete(`/admin/${type}s/${id}`);
      setSuccessMsg('Item deleted successfully');
      setTimeout(() => setSuccessMsg(null), 3000);
      loadTabAssets();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Failed to delete item');
    }
  };

  // Availability toggle helpers
  const handleToggleAvailability = async (item: any, type: string) => {
    let payload = {};
    if (type === 'gift-box') {
      payload = { ...item, price: Number(item.price), isAvailable: !item.isAvailable };
    } else if (type === 'candle-color') {
      payload = { ...item, isAvailable: !item.isAvailable };
    } else if (type === 'candle-scent') {
      payload = { ...item, price: Number(item.price), isAvailable: !item.isAvailable };
    } else if (type === 'greeting-card') {
      payload = { ...item, price: Number(item.price), isAvailable: !item.isAvailable };
    } else if (type === 'combo') {
      // Combos require special format
      payload = {
        name: item.name,
        description: item.description,
        imageUrl: item.imageUrl,
        includedGiftBoxId: item.includedGiftBoxId,
        includedGreetingCardId: item.includedGreetingCardId,
        comboPrice: Number(item.comboPrice),
        occasion: item.occasion,
        isFeatured: item.isFeatured,
        isAvailable: !item.isAvailable,
        candles: item.candles.map((c: any) => ({
          candleId: c.candleId,
          candleColorId: c.candleColorId,
          candleScentId: c.candleScentId,
          quantity: c.quantity,
        })),
      };
    }

    try {
      await api.put(`/admin/${type}s/${item.id}`, payload);
      setSuccessMsg('Availability updated successfully');
      setTimeout(() => setSuccessMsg(null), 3000);
      loadTabAssets();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Failed to update availability');
    }
  };

  // Open creation modal
  const openCreateModal = (type: string) => {
    setModalType(type);
    setEditingItem(null);
    setNameField('');
    setDescField('');
    setUrlField('');
    setPriceField('0.00');
    setHexField('#FFFFFF');
    setNotesField('');
    setBoolField(true);
    setFeaturedField(false);
    setBoxSelection('');
    setCardSelection('');
    setOccasionField('');
    setComboCandlesInput([{ candleId: '', candleColorId: '', candleScentId: '', quantity: 1 }]);
    setShowModal(true);
  };

  // Open editing modal
  const openEditModal = (item: any, type: string) => {
    setModalType(type);
    setEditingItem(item);
    setNameField(item.name);
    setDescField(item.description);
    setUrlField(item.imageUrl);
    setPriceField(item.price ? String(Number(item.price)) : '0.00');
    setHexField(item.hexCode || '#FFFFFF');
    setNotesField(item.scentNotes || '');
    setBoolField(item.isAvailable !== undefined ? item.isAvailable : item.allowCustomMessage);
    setFeaturedField(item.isFeatured || false);
    setBoxSelection(item.includedGiftBoxId || '');
    setCardSelection(item.includedGreetingCardId || '');
    setOccasionField(item.occasion || '');
    
    if (item.candles) {
      setComboCandlesInput(
        item.candles.map((c: any) => ({
          candleId: c.candleId,
          candleColorId: c.candleColorId,
          candleScentId: c.candleScentId,
          quantity: c.quantity,
        }))
      );
    }
    setShowModal(true);
  };

  // Submit Modal forms
  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    
    let endpoint = `/admin/${modalType}s`;
    let method = editingItem ? 'put' : 'post';
    if (editingItem) {
      endpoint += `/${editingItem.id}`;
    }

    let payload: any = {
      name: nameField,
      description: descField,
      imageUrl: urlField,
    };

    if (modalType === 'gift-box') {
      payload.price = parseFloat(priceField);
      payload.isAvailable = boolField;
    } else if (modalType === 'candle-color') {
      payload.hexCode = hexField;
      payload.isAvailable = boolField;
    } else if (modalType === 'candle-scent') {
      payload.scentNotes = notesField;
      payload.price = parseFloat(priceField);
      payload.isAvailable = boolField;
    } else if (modalType === 'greeting-card') {
      payload.price = parseFloat(priceField);
      payload.allowCustomMessage = boolField;
      payload.isAvailable = true; // Default
    } else if (modalType === 'combo') {
      payload.includedGiftBoxId = boxSelection;
      payload.includedGreetingCardId = cardSelection || null;
      payload.comboPrice = parseFloat(priceField);
      payload.occasion = occasionField;
      payload.isFeatured = featuredField;
      payload.isAvailable = boolField;
      payload.candles = comboCandlesInput.filter((c) => c.candleId && c.candleColorId && c.candleScentId);
    }

    try {
      if (method === 'post') {
        await api.post(endpoint, payload);
      } else {
        await api.put(endpoint, payload);
      }

      setSuccessMsg(editingItem ? 'Item updated successfully' : 'Item created successfully');
      setShowModal(false);
      setTimeout(() => setSuccessMsg(null), 3000);
      loadTabAssets();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Operation failed. Verify input types.');
    }
  };

  // Sub-items array editor in combos modal
  const addComboCandleRow = () => {
    setComboCandlesInput([...comboCandlesInput, { candleId: '', candleColorId: '', candleScentId: '', quantity: 1 }]);
  };

  const removeComboCandleRow = (idx: number) => {
    if (comboCandlesInput.length === 1) return;
    setComboCandlesInput(comboCandlesInput.filter((_, i) => i !== idx));
  };

  const updateComboCandleRow = (idx: number, field: string, val: any) => {
    setComboCandlesInput(
      comboCandlesInput.map((c, i) => {
        if (i === idx) {
          return { ...c, [field]: val };
        }
        return c;
      })
    );
  };

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <p className="text-stone-500 animate-pulse">Checking credentials authentication status...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Top dashboard banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-[#eaddcd] pb-6 gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-stone-900">Admin Control Center</h1>
          <p className="text-stone-500 text-xs mt-1">Logged in as {admin?.name} ({admin?.email})</p>
        </div>
        <button
          onClick={async () => {
            await logout();
            router.push('/admin/login');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-stone-950 text-stone-100 rounded-md text-xs font-semibold hover:bg-stone-850"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Alert Banners */}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-900 px-4 py-3 rounded-lg flex items-center gap-2 text-xs font-semibold">
          <AlertCircle className="h-4 w-4 text-red-650 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 px-4 py-3 rounded-lg flex items-center gap-2 text-xs font-semibold">
          <Check className="h-4 w-4 text-emerald-650 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Dashboard Tabs Sidebar Navigation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-3 space-y-2 bg-white border border-[#eaddcd] rounded-xl p-4 shadow-xs">
          <h2 className="text-[10px] uppercase font-bold text-stone-400 px-3 pb-2 block border-b border-stone-150">
            Administrative Tabs
          </h2>
          {[
            { id: 'orders', name: 'Guest Orders', icon: Package },
            { id: 'boxes', name: 'Gift Box Catalog', icon: Gift },
            { id: 'candles', name: 'Candle Shapes', icon: Flame },
            { id: 'colors', name: 'Candle Colors', icon: Paintbrush },
            { id: 'scents', name: 'Fragrances & Scents', icon: Wind },
            { id: 'cards', name: 'Greeting Cards', icon: Sparkles },
            { id: 'combos', name: 'Curated Combos', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setSelectedOrder(null);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-md transition-colors ${
                  activeTab === tab.id
                    ? 'bg-amber-100 text-amber-900 font-bold'
                    : 'text-stone-700 hover:bg-stone-50'
                }`}
              >
                <Icon className="h-4 w-4 text-amber-800" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>

        {/* Master Catalog Content Panel */}
        <div className="lg:col-span-9 bg-white border border-[#eaddcd] rounded-xl p-6 shadow-xs min-h-[50vh]">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-serif text-xl font-bold text-stone-950 uppercase tracking-wide">
              {activeTab === 'orders' ? 'Manage Orders' : `Catalog: ${activeTab}`}
            </h2>
            
            {activeTab !== 'orders' && (
              <button
                onClick={() => openCreateModal(activeTab.slice(0, -1))} // Box, Candle, Color, Scent, Card, Combo
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-amber-800 text-stone-50 rounded text-xs font-bold hover:bg-amber-700 shadow-xs"
              >
                <Plus className="h-4 w-4" />
                <span>Add Item</span>
              </button>
            )}
          </div>

          {loading ? (
            <p className="text-center py-20 text-stone-400 animate-pulse">Fetching records...</p>
          ) : (
            <>
              {/* ORDERS TAB */}
              {activeTab === 'orders' && (
                <div className="space-y-4">
                  {orders.length === 0 ? (
                    <p className="text-center py-10 text-stone-500">No guest orders placed yet.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs divide-y divide-stone-200">
                        <thead className="bg-stone-50 text-stone-600">
                          <tr>
                            <th className="p-3">Reference</th>
                            <th className="p-3">Customer</th>
                            <th className="p-3">Total Amount</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {orders.map((ord) => (
                            <tr key={ord.id} className="hover:bg-stone-50/50">
                              <td className="p-3 font-mono font-bold text-amber-900">{ord.orderCode}</td>
                              <td className="p-3">
                                <span className="font-bold block">{ord.customerName}</span>
                                <span className="text-[10px] text-stone-500 font-mono block">{ord.customerEmail}</span>
                              </td>
                              <td className="p-3 font-serif font-bold text-stone-900">${Number(ord.totalAmount).toFixed(2)}</td>
                              <td className="p-3">
                                <select
                                  value={ord.status}
                                  onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                                  className="border border-stone-200 rounded p-1 text-[11px] bg-white font-medium focus:outline-none"
                                >
                                  {['PENDING', 'CONFIRMED', 'PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((s) => (
                                    <option key={s} value={s}>{s}</option>
                                  ))}
                                </select>
                              </td>
                              <td className="p-3">
                                <button
                                  onClick={() => setSelectedOrder(ord)}
                                  className="inline-flex items-center gap-1 text-amber-800 hover:text-amber-900 font-bold"
                                >
                                  <Eye className="h-4 w-4" />
                                  <span>Inspect</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* BOXES TAB */}
              {activeTab === 'boxes' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {boxes.map((box) => (
                    <div key={box.id} className="p-4 border border-stone-200 rounded-xl flex justify-between gap-4">
                      <div className="flex gap-3">
                        <div className="h-14 w-14 rounded-lg overflow-hidden bg-stone-100 flex-shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={box.imageUrl} alt="" className="h-full w-full object-cover" />
                        </div>
                        <div>
                          <h3 className="font-bold text-stone-950 text-sm flex items-center gap-1.5">
                            {box.name}
                            <span className={`text-[9px] uppercase px-1.5 rounded font-bold ${box.isAvailable ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                              {box.isAvailable ? 'Active' : 'Muted'}
                            </span>
                          </h3>
                          <span className="text-xs font-bold text-amber-900 font-serif block">${Number(box.price).toFixed(2)}</span>
                        </div>
                      </div>
                      <div className="flex flex-col justify-between items-end">
                        <div className="flex gap-2">
                          <button onClick={() => openEditModal(box, 'gift-box')} className="text-stone-400 hover:text-stone-600 p-1 border border-stone-200 rounded">
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button onClick={() => handleDeleteItem(box.id, 'gift-box')} className="text-stone-400 hover:text-red-600 p-1 border border-stone-200 rounded">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <button
                          onClick={() => handleToggleAvailability(box, 'gift-box')}
                          className="text-[10px] underline text-stone-400 hover:text-stone-600 font-semibold"
                        >
                          Toggle Active
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* CANDLES TAB */}
              {activeTab === 'candles' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {candles.map((candle) => (
                    <div key={candle.id} className="p-4 border border-stone-200 rounded-xl flex justify-between gap-4">
                      <div className="flex gap-3">
                        <div className="h-14 w-14 rounded-lg overflow-hidden bg-stone-100 flex-shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={candle.imageUrl} alt="" className="h-full w-full object-cover" />
                        </div>
                        <div>
                          <h3 className="font-bold text-stone-950 text-sm">{candle.name}</h3>
                          <p className="text-stone-500 text-[10px] font-light line-clamp-2 mt-1 leading-normal">{candle.description}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 items-start flex-shrink-0">
                        <button onClick={() => openEditModal(candle, 'candle')} className="text-stone-400 hover:text-stone-600 p-1 border border-stone-200 rounded">
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => handleDeleteItem(candle.id, 'candle')} className="text-stone-400 hover:text-red-650 p-1 border border-stone-200 rounded">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* COLORS TAB */}
              {activeTab === 'colors' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {colors.map((color) => (
                    <div key={color.id} className="p-4 border border-stone-200 rounded-xl flex justify-between gap-4">
                      <div className="flex gap-3 items-center">
                        <div className="h-12 w-12 rounded-full border border-stone-200 flex-shrink-0" style={{ backgroundColor: color.hexCode }} />
                        <div>
                          <h3 className="font-bold text-stone-950 text-sm flex items-center gap-2">
                            {color.name}
                            <span className={`text-[9px] uppercase px-1.5 rounded font-bold ${color.isAvailable ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                              {color.isAvailable ? 'Active' : 'Muted'}
                            </span>
                          </h3>
                          <span className="text-[10px] text-stone-400 font-mono block mt-0.5">{color.hexCode}</span>
                        </div>
                      </div>
                      <div className="flex flex-col justify-between items-end">
                        <div className="flex gap-2">
                          <button onClick={() => openEditModal(color, 'candle-color')} className="text-stone-400 hover:text-stone-600 p-1 border border-stone-200 rounded">
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button onClick={() => handleDeleteItem(color.id, 'candle-color')} className="text-stone-400 hover:text-red-650 p-1 border border-stone-200 rounded">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <button
                          onClick={() => handleToggleAvailability(color, 'candle-color')}
                          className="text-[10px] underline text-stone-400 hover:text-stone-600 font-semibold"
                        >
                          Toggle Active
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* SCENTS TAB */}
              {activeTab === 'scents' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {scents.map((scent) => (
                    <div key={scent.id} className="p-4 border border-stone-200 rounded-xl flex justify-between gap-4">
                      <div className="flex gap-3">
                        <div className="h-14 w-14 rounded-lg overflow-hidden bg-stone-100 flex-shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={scent.imageUrl} alt="" className="h-full w-full object-cover" />
                        </div>
                        <div>
                          <h3 className="font-bold text-stone-950 text-sm flex items-center gap-2">
                            {scent.name}
                            <span className={`text-[9px] uppercase px-1.5 rounded font-bold ${scent.isAvailable ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                              {scent.isAvailable ? 'Active' : 'Muted'}
                            </span>
                          </h3>
                          <span className="text-[10px] text-amber-900 font-serif font-bold block mt-0.5">${Number(scent.price).toFixed(2)}</span>
                          <span className="text-[9px] text-stone-400 font-light block mt-0.5">Notes: {scent.scentNotes}</span>
                        </div>
                      </div>
                      <div className="flex flex-col justify-between items-end">
                        <div className="flex gap-2">
                          <button onClick={() => openEditModal(scent, 'candle-scent')} className="text-stone-400 hover:text-stone-600 p-1 border border-stone-200 rounded">
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button onClick={() => handleDeleteItem(scent.id, 'candle-scent')} className="text-stone-400 hover:text-red-650 p-1 border border-stone-200 rounded">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <button
                          onClick={() => handleToggleAvailability(scent, 'candle-scent')}
                          className="text-[10px] underline text-stone-400 hover:text-stone-600 font-semibold"
                        >
                          Toggle Active
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* CARDS TAB */}
              {activeTab === 'cards' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {cards.map((card) => (
                    <div key={card.id} className="p-4 border border-stone-200 rounded-xl flex justify-between gap-4">
                      <div className="flex gap-3">
                        <div className="h-14 w-14 rounded-lg overflow-hidden bg-stone-100 flex-shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={card.imageUrl} alt="" className="h-full w-full object-cover" />
                        </div>
                        <div>
                          <h3 className="font-bold text-stone-950 text-sm flex items-center gap-2">
                            {card.name}
                            <span className={`text-[9px] uppercase px-1.5 rounded font-bold ${card.isAvailable ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                              {card.isAvailable ? 'Active' : 'Muted'}
                            </span>
                          </h3>
                          <span className="text-xs font-bold text-amber-900 font-serif block">${Number(card.price).toFixed(2)}</span>
                          <span className="text-[9px] text-stone-400 block mt-0.5">{card.allowCustomMessage ? 'Custom Message Allowed' : 'Printed Standard Only'}</span>
                        </div>
                      </div>
                      <div className="flex flex-col justify-between items-end">
                        <div className="flex gap-2">
                          <button onClick={() => openEditModal(card, 'greeting-card')} className="text-stone-400 hover:text-stone-600 p-1 border border-stone-200 rounded">
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button onClick={() => handleDeleteItem(card.id, 'greeting-card')} className="text-stone-400 hover:text-red-650 p-1 border border-stone-200 rounded">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <button
                          onClick={() => handleToggleAvailability(card, 'greeting-card')}
                          className="text-[10px] underline text-stone-400 hover:text-stone-600 font-semibold"
                        >
                          Toggle Active
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* COMBOS TAB */}
              {activeTab === 'combos' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {combos.map((combo) => (
                    <div key={combo.id} className="p-4 border border-stone-200 rounded-xl flex justify-between gap-4">
                      <div className="flex gap-3">
                        <div className="h-14 w-14 rounded-lg overflow-hidden bg-stone-100 flex-shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={combo.imageUrl} alt="" className="h-full w-full object-cover" />
                        </div>
                        <div>
                          <h3 className="font-bold text-stone-950 text-sm flex items-center gap-2">
                            {combo.name}
                            <span className={`text-[9px] uppercase px-1.5 rounded font-bold ${combo.isAvailable ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                              {combo.isAvailable ? 'Active' : 'Muted'}
                            </span>
                          </h3>
                          <span className="text-xs font-bold text-amber-900 font-serif block">${Number(combo.comboPrice).toFixed(2)}</span>
                          <span className="text-[9px] text-stone-400 block mt-0.5">{combo.occasion} | Featured: {combo.isFeatured ? 'Yes' : 'No'}</span>
                        </div>
                      </div>
                      <div className="flex flex-col justify-between items-end flex-shrink-0">
                        <div className="flex gap-2">
                          <button onClick={() => openEditModal(combo, 'combo')} className="text-stone-400 hover:text-stone-600 p-1 border border-stone-200 rounded">
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button onClick={() => handleDeleteItem(combo.id, 'combo')} className="text-stone-400 hover:text-red-650 p-1 border border-stone-200 rounded">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <button
                          onClick={() => handleToggleAvailability(combo, 'combo')}
                          className="text-[10px] underline text-stone-400 hover:text-stone-600 font-semibold"
                        >
                          Toggle Active
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* INSPECT ORDER OVERLAY MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#faf6f0] border border-[#eaddcd] rounded-2xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-6 shadow-xl relative">
            <button
              onClick={() => setSelectedOrder(null)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-600 font-bold"
            >
              ✕
            </button>
            <h2 className="font-serif text-xl font-bold text-stone-950">
              Inspect Guest Order: <span className="font-mono text-amber-900">{selectedOrder.orderCode}</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-stone-600 bg-white border border-[#eaddcd] rounded-xl p-4">
              <div>
                <span className="font-bold text-stone-900 block">Customer details</span>
                <p className="mt-1">{selectedOrder.customerName}</p>
                <p className="text-stone-450 font-mono mt-0.5">{selectedOrder.customerEmail}</p>
                <p className="text-stone-450 mt-0.5">{selectedOrder.customerPhone}</p>
              </div>
              <div>
                <span className="font-bold text-stone-900 block">Shipping address</span>
                <p className="mt-1 leading-relaxed whitespace-pre-line">{selectedOrder.shippingAddress}</p>
              </div>
            </div>

            <div className="space-y-3">
              <span className="text-xs uppercase font-bold text-stone-400 block">Constituent Snapshot Details</span>
              {selectedOrder.items?.map((item: any, idx: number) => (
                <div key={idx} className="bg-white border border-stone-250 rounded-xl p-4 space-y-3 text-xs">
                  <div className="flex justify-between border-b border-stone-100 pb-2">
                    <span className="font-bold text-stone-950">Item #{idx + 1} ({item.itemType})</span>
                    <span className="font-bold text-stone-600">Qty: {item.quantity} × ${Number(item.unitPrice).toFixed(2)}</span>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-stone-500">
                    <div>
                      <span className="font-bold text-stone-700 block">Gift Box Container:</span>
                      <span>{item.giftBoxSnapshot.name} (${Number(item.giftBoxSnapshot.price).toFixed(2)})</span>
                    </div>
                    {item.greetingCardSnapshot && (
                      <div>
                        <span className="font-bold text-stone-700 block">Greeting Card:</span>
                        <span>{item.greetingCardSnapshot.name} (${Number(item.greetingCardSnapshot.price).toFixed(2)})</span>
                        {item.customCardMessage && <p className="italic mt-1 text-stone-400">"{item.customCardMessage}"</p>}
                      </div>
                    )}
                  </div>

                  <div className="border-t border-stone-200/50 pt-2 space-y-1">
                    <span className="text-[10px] text-stone-400 font-bold block">Candles Snapshot</span>
                    {item.candlesSnapshot.map((c: any, i: number) => (
                      <div key={i} className="pl-1 text-[11px] flex gap-1.5 items-center">
                        <Flame className="h-3 w-3 text-amber-700" />
                        <span>
                          {c.candleName} × {c.quantity} • Color: {c.colorName} ({c.hexCode}) • Scent: {c.scentName} ({c.scentNotes})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-stone-200">
              <div className="text-xs">
                <span>Grand Total: </span>
                <span className="font-serif font-bold text-amber-900 text-sm">${Number(selectedOrder.totalAmount).toFixed(2)}</span>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 bg-stone-900 text-white rounded text-xs"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CRUD MANAGEMENT OVERLAY MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleModalSubmit}
            className="bg-[#faf6f0] border border-[#eaddcd] rounded-2xl p-6 max-w-xl w-full max-h-[85vh] overflow-y-auto space-y-4 shadow-xl relative"
          >
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-600 font-bold"
            >
              ✕
            </button>
            
            <h3 className="font-serif text-lg font-bold text-stone-950">
              {editingItem ? 'Edit Asset' : 'Create Asset'} ({modalType})
            </h3>

            {/* Standard Name / Image fields */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-600 block">Name</label>
              <input
                type="text"
                required
                value={nameField}
                onChange={(e) => setNameField(e.target.value)}
                className="w-full border border-stone-200 bg-white rounded p-2 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-600 block">Description</label>
              <textarea
                rows={2}
                required
                value={descField}
                onChange={(e) => setDescField(e.target.value)}
                className="w-full border border-stone-200 bg-white rounded p-2 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-600 block">Image URL</label>
              <input
                type="url"
                required
                value={urlField}
                onChange={(e) => setUrlField(e.target.value)}
                className="w-full border border-stone-200 bg-white rounded p-2 text-xs"
              />
            </div>

            {/* Box, Scent, Card Price */}
            {(modalType === 'gift-box' || modalType === 'candle-scent' || modalType === 'greeting-card' || modalType === 'combo') && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-600 block">Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={priceField}
                  onChange={(e) => setPriceField(e.target.value)}
                  className="w-full border border-stone-200 bg-white rounded p-2 text-xs"
                />
              </div>
            )}

            {/* Color Hex */}
            {modalType === 'candle-color' && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-600 block">Hex Code (e.g. #FFC0CB)</label>
                <input
                  type="text"
                  required
                  pattern="^#[0-9A-Fa-f]{6}$"
                  value={hexField}
                  onChange={(e) => setHexField(e.target.value)}
                  className="w-full border border-stone-200 bg-white rounded p-2 text-xs"
                />
              </div>
            )}

            {/* Scent notes */}
            {modalType === 'candle-scent' && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-600 block">Scent Notes (comma separated)</label>
                <input
                  type="text"
                  required
                  value={notesField}
                  onChange={(e) => setNotesField(e.target.value)}
                  className="w-full border border-stone-200 bg-white rounded p-2 text-xs"
                />
              </div>
            )}

            {/* Checkboxes */}
            {(modalType === 'gift-box' || modalType === 'candle-color' || modalType === 'candle-scent' || modalType === 'combo') && (
              <div className="flex items-center gap-2 py-1">
                <input
                  type="checkbox"
                  id="availField"
                  checked={boolField}
                  onChange={(e) => setBoolField(e.target.checked)}
                />
                <label htmlFor="availField" className="text-xs font-bold text-stone-600">Available (Active in shop)</label>
              </div>
            )}

            {modalType === 'greeting-card' && (
              <div className="flex items-center gap-2 py-1">
                <input
                  type="checkbox"
                  id="messageField"
                  checked={boolField}
                  onChange={(e) => setBoolField(e.target.checked)}
                />
                <label htmlFor="messageField" className="text-xs font-bold text-stone-600">Allow Custom Card Message</label>
              </div>
            )}

            {/* Combo inputs */}
            {modalType === 'combo' && (
              <div className="space-y-4 pt-4 border-t border-stone-200">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-stone-600">Occasion</label>
                    <input
                      type="text"
                      required
                      value={occasionField}
                      onChange={(e) => setOccasionField(e.target.value)}
                      placeholder="Birthday"
                      className="w-full border border-stone-200 bg-white rounded p-2 text-xs"
                    />
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-stone-600">Gift Box Container</label>
                    <select
                      required
                      value={boxSelection}
                      onChange={(e) => setBoxSelection(e.target.value)}
                      className="w-full border border-stone-200 bg-white rounded p-2 text-xs"
                    >
                      <option value="">-- Select Box --</option>
                      {boxes.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-stone-600">Greeting Card (Optional)</label>
                    <select
                      value={cardSelection}
                      onChange={(e) => setCardSelection(e.target.value)}
                      className="w-full border border-stone-200 bg-white rounded p-2 text-xs"
                    >
                      <option value="">-- None --</option>
                      {cards.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-xs font-bold text-stone-600">
                    <input
                      type="checkbox"
                      checked={featuredField}
                      onChange={(e) => setFeaturedField(e.target.checked)}
                    />
                    <span>Featured on Home</span>
                  </label>
                  
                  <label className="flex items-center gap-2 text-xs font-bold text-stone-600">
                    <input
                      type="checkbox"
                      checked={boolField}
                      onChange={(e) => setBoolField(e.target.checked)}
                    />
                    <span>Available</span>
                  </label>
                </div>

                {/* Custom Nested Candles */}
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-bold text-stone-700 block">Packaged Candles</span>
                  {comboCandlesInput.map((row, idx) => (
                    <div key={idx} className="p-3 border border-stone-200 rounded-lg space-y-2 bg-stone-50/50 relative">
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                        <select
                          required
                          value={row.candleId}
                          onChange={(e) => updateComboCandleRow(idx, 'candleId', e.target.value)}
                          className="border border-stone-250 rounded p-1 bg-white"
                        >
                          <option value="">-- Candle --</option>
                          {candles.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>

                        <select
                          required
                          value={row.candleColorId}
                          onChange={(e) => updateComboCandleRow(idx, 'candleColorId', e.target.value)}
                          className="border border-stone-250 rounded p-1 bg-white"
                        >
                          <option value="">-- Color --</option>
                          {colors.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>

                        <select
                          required
                          value={row.candleScentId}
                          onChange={(e) => updateComboCandleRow(idx, 'candleScentId', e.target.value)}
                          className="border border-stone-250 rounded p-1 bg-white"
                        >
                          <option value="">-- Scent --</option>
                          {scents.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>

                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="number"
                            required
                            min="1"
                            value={row.quantity}
                            onChange={(e) => updateComboCandleRow(idx, 'quantity', parseInt(e.target.value) || 1)}
                            className="border border-stone-250 rounded p-1 w-14 bg-white"
                          />
                          {comboCandlesInput.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeComboCandleRow(idx)}
                              className="text-stone-400 hover:text-red-650"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addComboCandleRow}
                    className="py-1 px-3 border border-stone-300 text-stone-600 rounded text-[10px] font-semibold bg-white hover:bg-stone-50"
                  >
                    + Add Candle to Combo
                  </button>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-stone-200">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border border-stone-300 rounded text-stone-600 text-xs font-semibold hover:bg-stone-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-amber-800 text-white rounded text-xs font-bold hover:bg-amber-700"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
