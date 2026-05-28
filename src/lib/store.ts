import { create } from 'zustand';
import { FoodItem, Order, OrderType, calcMaxPrepTime, formatPrepTimeRange, nextOrderNumber } from './data';

// ─────────────────────────────────────────────────────────────────────────────
// CART STORE
// ─────────────────────────────────────────────────────────────────────────────
export type CartItem = FoodItem & { quantity: number };

type CartStore = {
  items: CartItem[];
  customerName: string;
  phone: string;
  orderType: OrderType;
  tableNumber: string;
  deliveryAddress: string;

  setOrderMeta: (
    meta: Partial<Pick<CartStore, 'customerName' | 'phone' | 'orderType' | 'tableNumber' | 'deliveryAddress'>>
  ) => void;
  addItem: (item: FoodItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalPrice: () => number;
  totalItems: () => number;
  buildOrder: () => Order;
};

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  customerName: '',
  phone: '',
  orderType: 'dine-in',
  tableNumber: '',
  deliveryAddress: '',

  setOrderMeta: (meta) => set((state) => ({ ...state, ...meta })),

  addItem: (item) =>
    set((state) => {
      const existing = state.items.find((i) => i.id === item.id);
      if (existing) {
        return { items: state.items.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)) };
      }
      return { items: [...state.items, { ...item, quantity: 1 }] };
    }),

  removeItem: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),

  updateQuantity: (id, quantity) =>
    set((state) => {
      if (quantity <= 0) return { items: state.items.filter((i) => i.id !== id) };
      return { items: state.items.map((i) => (i.id === id ? { ...i, quantity } : i)) };
    }),

  clearCart: () => set({ items: [], customerName: '', phone: '', deliveryAddress: '' }),

  totalPrice: () => get().items.reduce((t, i) => t + i.price * i.quantity, 0),

  totalItems: () => get().items.reduce((t, i) => t + i.quantity, 0),

  buildOrder: (): Order => {
    const s = get();
    const prepItems = s.items.map((i) => ({ prepTime: i.prepTime, quantity: i.quantity }));
    const maxMins = calcMaxPrepTime(prepItems);
    return {
      id: Date.now().toString(),
      orderNumber: nextOrderNumber(),
      tableNumber: s.orderType === 'dine-in' ? s.tableNumber : undefined,
      customerName: s.customerName,
      phone: s.phone,
      orderType: s.orderType,
      deliveryAddress: s.orderType === 'delivery' ? s.deliveryAddress : undefined,
      items: s.items.map((i) => ({
        id: i.id,
        name: i.name,
        price: i.price,
        quantity: i.quantity,
        image: i.image,
      })),
      totalItems: s.totalItems(),
      totalAmount: s.totalPrice(),
      estimatedPrepTime: formatPrepTimeRange(maxMins),
      status: 'pending',
      placedAt: new Date().toISOString(),
    };
  },
}));

// ─────────────────────────────────────────────────────────────────────────────
// ORDER STORE — Firebase-backed (with localStorage fallback if not configured)
// ─────────────────────────────────────────────────────────────────────────────
import { isFirebaseConfigured } from './firebase';
import { 
  addOrderToFirestore, 
  updateOrderStatusInFirestore, 
  subscribeToFirestoreOrders,
  validateOrder,
  sanitizeOrderForFirestore
} from './firestore';

const LS_KEY = 'foodssden_orders';

// In production, we don't seed with demo orders anymore to ensure admin sees only real customer orders,
// but for the local fallback mode, we can keep the demo orders or start clean.
// Let's start with empty orders, but keep a helper to seed if the user wants.
const INITIAL_LOCAL_ORDERS: Order[] = [];

/** Load orders from localStorage for fallback mode */
function loadLocalOrders(): Order[] {
  if (typeof window === 'undefined') return INITIAL_LOCAL_ORDERS;
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) {
      localStorage.setItem(LS_KEY, JSON.stringify(INITIAL_LOCAL_ORDERS));
      return INITIAL_LOCAL_ORDERS;
    }
    return JSON.parse(raw) as Order[];
  } catch {
    return INITIAL_LOCAL_ORDERS;
  }
}

/** Persist orders to localStorage for fallback mode */
function saveLocalOrders(orders: Order[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(orders));
    window.dispatchEvent(new StorageEvent('storage', { key: LS_KEY, newValue: JSON.stringify(orders) }));
  } catch {}
}

type OrderStore = {
  orders: Order[];
  isLoading: boolean;
  isFirebase: boolean;
  error: string | null;
  activeListeners: number;
  
  addOrder: (order: Order) => Promise<void>;
  updateStatus: (id: string, status: Order['status']) => Promise<void>;
  initListener: () => (() => void);
  _syncFromStorage: () => void; // for fallback tab-sync
};

export const useOrderStore = create<OrderStore>((set, get) => ({
  orders: [],
  isLoading: false,
  isFirebase: isFirebaseConfigured || false,
  error: null,
  activeListeners: 0,

  addOrder: async (order) => {
    // Validate order first
    const validation = validateOrder(order);
    if (!validation.valid) {
      const errMsg = validation.error || "Invalid order details";
      set({ error: errMsg });
      throw new Error(errMsg);
    }

    // Sanitize order
    const sanitized = sanitizeOrderForFirestore(order);

    const { isFirebase } = get();
    if (isFirebase) {
      try {
        await addOrderToFirestore(sanitized);
      } catch (err: any) {
        console.error("Failed to add order to Firestore:", err);
        set({ error: err.message || "Failed to place order" });
        throw err;
      }
    } else {
      // Fallback
      set((s) => {
        const updated = [sanitized, ...s.orders];
        saveLocalOrders(updated);
        return { orders: updated };
      });
    }
  },

  updateStatus: async (id, status) => {
    const { isFirebase } = get();
    if (isFirebase) {
      try {
        await updateOrderStatusInFirestore(id, status);
      } catch (err: any) {
        console.error("Failed to update order status in Firestore:", err);
        set({ error: err.message || "Failed to update order" });
      }
    } else {
      // Fallback
      set((s) => {
        const updated = s.orders.map((o) => (o.id === id ? { ...o, status } : o));
        saveLocalOrders(updated);
        return { orders: updated };
      });
    }
  },

  initListener: () => {
    const { isFirebase } = get();
    
    // Reference counting to manage listener lifecycle robustly
    if (get().activeListeners > 0) {
      set((s) => ({ activeListeners: s.activeListeners + 1 }));
      return () => {
        set((s) => ({ activeListeners: Math.max(0, s.activeListeners - 1) }));
      };
    }

    set({ activeListeners: 1, isLoading: isFirebase });

    let unsubscribe = () => {};

    if (isFirebase) {
      unsubscribe = subscribeToFirestoreOrders(
        (orders) => {
          set({ orders, isLoading: false, error: null });
        },
        (error) => {
          set({ error: error.message, isLoading: false });
        }
      );
    } else {
      // Fallback local listener
      set({ orders: loadLocalOrders(), isLoading: false });
      
      const handleStorage = (e: StorageEvent) => {
        if (e.key === LS_KEY) {
          set({ orders: loadLocalOrders() });
        }
      };
      
      if (typeof window !== 'undefined') {
        window.addEventListener('storage', handleStorage);
      }
      
      unsubscribe = () => {
        if (typeof window !== 'undefined') {
          window.removeEventListener('storage', handleStorage);
        }
      };
    }

    return () => {
      set((s) => {
        const nextCount = Math.max(0, s.activeListeners - 1);
        if (nextCount === 0) {
          unsubscribe();
          return { activeListeners: 0, isLoading: false };
        }
        return { activeListeners: nextCount };
      });
    };
  },

  _syncFromStorage: () => {
    if (!get().isFirebase) {
      set({ orders: loadLocalOrders() });
    }
  }
}));
