import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const TAX_RATE_PCT = 16;

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string | null;
  modifiers?: Record<string, any>;
}

interface CartState {
  items: CartItem[];
  orderType: 'dine-in' | 'pickup' | 'delivery';
  tableNumber: string;
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  setOrderDetails: (orderType: 'dine-in' | 'pickup' | 'delivery', tableNumber: string) => void;
  clearCart: () => void;
  subtotal: () => number;
  tax: () => number;
  total: () => number;
  itemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      orderType: 'dine-in',
      tableNumber: '',
      addItem: (item) => {
        set((state) => {
          const existing = state.items.find((i) => i.id === item.id);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i
              ),
            };
          }
          return { items: [...state.items, item] };
        });
      },
      removeItem: (id) => {
        set((state) => ({ items: state.items.filter((i) => i.id !== id) }));
      },
      updateQuantity: (id, quantity) => {
        set((state) => ({
          items: state.items.map((i) =>
            i.id === id ? { ...i, quantity: Math.max(0, quantity) } : i
          ),
        }));
      },
      setOrderDetails: (orderType, tableNumber) => {
        set({ orderType, tableNumber });
      },
      clearCart: () => set({ items: [], orderType: 'dine-in', tableNumber: '' }),
      subtotal: () => {
        return get().items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      },
      tax: () => {
        return get().subtotal() * (TAX_RATE_PCT / 100);
      },
      total: () => {
        return get().subtotal() + get().tax();
      },
      itemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },
    }),
    { name: 'dala-cart' }
  )
);
