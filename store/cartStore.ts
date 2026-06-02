import { create } from 'zustand';
import { api } from '../lib/api';
import { Cart } from '../types';

interface CartState {
  cart: Cart | null;
  isLoading: boolean;
  error: string | null;
  fetchCart: (sessionId: string) => Promise<void>;
  addComboToCart: (sessionId: string, giftComboId: string, quantity: number) => Promise<boolean>;
  addCustomSetToCart: (sessionId: string, payload: {
    giftBoxId: string;
    greetingCardId?: string | null;
    customCardMessage?: string | null;
    candles: Array<{
      candleId: string;
      candleColorId: string;
      candleScentId: string;
      quantity: number;
    }>;
    quantity: number;
  }) => Promise<boolean>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCartLocal: () => void;
}

export const useCartStore = create<CartState>((set, get) => ({
  cart: null,
  isLoading: false,
  error: null,

  fetchCart: async (sessionId: string) => {
    if (!sessionId) return;
    set({ isLoading: true, error: null });
    try {
      const response = await api.get(`/cart?sessionId=${sessionId}`);
      set({ cart: response.data, isLoading: false });
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to fetch cart',
        isLoading: false,
      });
    }
  },

  addComboToCart: async (sessionId: string, giftComboId: string, quantity: number) => {
    set({ isLoading: true, error: null });
    try {
      await api.post('/cart/combo', { sessionId, giftComboId, quantity });
      await get().fetchCart(sessionId);
      return true;
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to add combo to cart',
        isLoading: false,
      });
      return false;
    }
  },

  addCustomSetToCart: async (sessionId: string, payload) => {
    set({ isLoading: true, error: null });
    try {
      await api.post('/cart/custom', { ...payload, sessionId });
      await get().fetchCart(sessionId);
      return true;
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to add custom gift set to cart',
        isLoading: false,
      });
      return false;
    }
  },

  updateQuantity: async (itemId: string, quantity: number) => {
    const currentCart = get().cart;
    if (!currentCart) return;
    try {
      await api.put(`/cart/items/${itemId}`, { quantity });
      // Optimistic or simple refetch
      await get().fetchCart(currentCart.sessionId);
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Failed to update quantity' });
    }
  },

  removeItem: async (itemId: string) => {
    const currentCart = get().cart;
    if (!currentCart) return;
    try {
      await api.delete(`/cart/items/${itemId}`);
      await get().fetchCart(currentCart.sessionId);
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Failed to remove item' });
    }
  },

  clearCartLocal: () => {
    set({ cart: null });
  },
}));
