import { create } from 'zustand';
import api from '../services/api';

interface CartState {
  cartCount: number;
  hasLoaded: boolean;
  setCartCount: (count: number) => void;
  fetchCartCount: (force?: boolean) => Promise<void>;
  resetCart: () => void;
}

export const useCartStore = create<CartState>((set, get) => ({
  cartCount: 0,
  hasLoaded: false,
  setCartCount: (count: number) => set({ cartCount: count, hasLoaded: true }),
  fetchCartCount: async (force = false) => {
    if (!force && get().hasLoaded) return;
    try {
      const res = await api.get('/cart');
      set({ cartCount: res.data?.totalQuantity || 0, hasLoaded: true });
    } catch {
      set({ cartCount: 0, hasLoaded: true });
    }
  },
  resetCart: () => set({ cartCount: 0, hasLoaded: false }),
}));
