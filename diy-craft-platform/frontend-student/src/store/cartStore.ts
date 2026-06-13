import { create } from 'zustand';
import { CourseSchedule, MaterialSKU } from '../types';

interface CartItem {
  type: 'course' | 'material';
  schedule?: CourseSchedule;
  sku?: MaterialSKU;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addCourse: (schedule: CourseSchedule) => void;
  addMaterial: (sku: MaterialSKU, quantity: number) => void;
  removeItem: (index: number) => void;
  updateQuantity: (index: number, quantity: number) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  addCourse: (schedule) => {
    set((state) => ({
      items: [...state.items, { type: 'course', schedule, quantity: 1 }],
    }));
  },
  addMaterial: (sku, quantity) => {
    set((state) => ({
      items: [...state.items, { type: 'material', sku, quantity }],
    }));
  },
  removeItem: (index) => {
    set((state) => ({
      items: state.items.filter((_, i) => i !== index),
    }));
  },
  updateQuantity: (index, quantity) => {
    set((state) => ({
      items: state.items.map((item, i) =>
        i === index ? { ...item, quantity } : item
      ),
    }));
  },
  clearCart: () => set({ items: [] }),
  getTotalPrice: () => {
    return get().items.reduce((total, item) => {
      if (item.type === 'course' && item.schedule) {
        return total + (item.schedule.course?.price || 0) * item.quantity;
      }
      if (item.type === 'material' && item.sku) {
        return total + item.sku.price * item.quantity;
      }
      return total;
    }, 0);
  },
}));
