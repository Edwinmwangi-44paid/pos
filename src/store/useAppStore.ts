import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  CartItem,
  Expense,
  HeldOrder,
  PaymentMethod,
  Product,
  PurchaseOrder,
  StockAdjustment,
  Supplier,
  SyncStatus,
  Transaction,
} from '@/types';

interface AppState {
  products: Product[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  transactions: Transaction[];
  expenses: Expense[];
  stockAdjustments: StockAdjustment[];
  cart: CartItem[];
  heldOrders: HeldOrder[];
  cartDiscount: number; // global percentage discount
  customerName: string;
  syncStatus: SyncStatus;
  lastSyncedAt: string;

  // Cart actions
  addToCart: (product: Product) => void;
  updateCartQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  setCartDiscount: (percent: number) => void;
  setCustomerName: (name: string) => void;
  clearCart: () => void;
  holdCurrentOrder: () => void;
  recallHeldOrder: (id: string) => void;
  deleteHeldOrder: (id: string) => void;

  // Checkout
  completeSale: (paymentMethod: PaymentMethod) => Transaction;

  // Inventory & CRUD
  addProduct: (product: Omit<Product, 'id'>) => void;
  adjustStock: (productId: string, delta: number, type: StockAdjustment['type'], note: string) => void;
  addSupplier: (supplier: Omit<Supplier, 'id'>) => void;
  addPurchaseOrder: (po: Omit<PurchaseOrder, 'id'>) => void;
  updatePurchaseStatus: (id: string, status: PurchaseOrder['status']) => void;
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  refundTransaction: (id: string) => void;

  // Sync
  triggerSync: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      products: [],
      suppliers: [],
      purchaseOrders: [],
      transactions: [],
      expenses: [],
      stockAdjustments: [],
      cart: [],
      heldOrders: [],
      cartDiscount: 0,
      customerName: 'Walk-in Customer',
      syncStatus: 'synced',
      lastSyncedAt: 'Not synced',

  addToCart: (product) =>
    set((state) => {
      if (product.stock <= 0) return state;
      const existing = state.cart.find((item) => item.product.id === product.id);
      if (existing) {
        const nextQty = Math.min(existing.quantity + 1, product.stock);
        return {
          cart: state.cart.map((item) =>
            item.product.id === product.id ? { ...item, quantity: nextQty } : item
          ),
        };
      }
      return {
        cart: [...state.cart, { product, quantity: 1, discountPercent: 0 }],
      };
    }),

  updateCartQty: (productId, qty) =>
    set((state) => {
      if (qty <= 0) {
        return { cart: state.cart.filter((item) => item.product.id !== productId) };
      }
      return {
        cart: state.cart.map((item) =>
          item.product.id === productId
            ? { ...item, quantity: Math.min(qty, item.product.stock) }
            : item
        ),
      };
    }),

  removeFromCart: (productId) =>
    set((state) => ({
      cart: state.cart.filter((item) => item.product.id !== productId),
    })),

  setCartDiscount: (percent) =>
    set({ cartDiscount: Math.max(0, Math.min(100, percent)) }),

  setCustomerName: (name) => set({ customerName: name }),

  clearCart: () => set({ cart: [], cartDiscount: 0, customerName: 'Walk-in Customer' }),

  holdCurrentOrder: () =>
    set((state) => {
      if (state.cart.length === 0) return state;
      const held: HeldOrder = {
        id: `hold-${Date.now()}`,
        label: `Order #${state.heldOrders.length + 1}`,
        items: state.cart,
        customerName: state.customerName,
        createdAt: new Date().toISOString(),
      };
      return {
        heldOrders: [held, ...state.heldOrders],
        cart: [],
        cartDiscount: 0,
        customerName: 'Walk-in Customer',
      };
    }),

  recallHeldOrder: (id) =>
    set((state) => {
      const target = state.heldOrders.find((h) => h.id === id);
      if (!target) return state;
      return {
        cart: target.items,
        customerName: target.customerName,
        heldOrders: state.heldOrders.filter((h) => h.id !== id),
      };
    }),

  deleteHeldOrder: (id) =>
    set((state) => ({
      heldOrders: state.heldOrders.filter((h) => h.id !== id),
    })),

  completeSale: (paymentMethod) => {
    const state = get();
    const subtotal = state.cart.reduce(
      (sum, item) => sum + item.product.sellPrice * item.quantity,
      0
    );
    const discount = subtotal * (state.cartDiscount / 100);
    const taxable = subtotal - discount;
    const tax = 0;
    const total = taxable;
    const costTotal = state.cart.reduce(
      (sum, item) => sum + item.product.costPrice * item.quantity,
      0
    );
    const itemsCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      receiptNo: `RCP-2026-${1049 + state.transactions.length}`,
      timestamp: new Date().toISOString(),
      cashier: 'Elena Rostova',
      customerName: state.customerName || 'Walk-in Customer',
      itemsCount,
      subtotal,
      discount,
      tax,
      total,
      costTotal,
      paymentMethod,
      status: 'completed',
    };

    const updatedProducts = state.products.map((prod) => {
      const cartItem = state.cart.find((c) => c.product.id === prod.id);
      if (!cartItem) return prod;
      return { ...prod, stock: Math.max(0, prod.stock - cartItem.quantity) };
    });

    const newAdjustments: StockAdjustment[] = state.cart.map((cartItem) => ({
      id: `sa-${Date.now()}-${cartItem.product.id}`,
      date: new Date().toISOString(),
      productId: cartItem.product.id,
      productName: cartItem.product.name,
      sku: cartItem.product.sku,
      type: 'sale',
      quantityDelta: -cartItem.quantity,
      previousStock: cartItem.product.stock,
      newStock: Math.max(0, cartItem.product.stock - cartItem.quantity),
      user: 'Elena Rostova',
      note: `Sold on ${newTx.receiptNo}`,
    }));

    set({
      transactions: [newTx, ...state.transactions],
      products: updatedProducts,
      stockAdjustments: [...newAdjustments, ...state.stockAdjustments],
      cart: [],
      cartDiscount: 0,
      customerName: 'Walk-in Customer',
    });

    return newTx;
  },

  addProduct: (product) =>
    set((state) => ({
      products: [{ ...product, id: `p-${Date.now()}` }, ...state.products],
    })),

  adjustStock: (productId, delta, type, note) =>
    set((state) => {
      const target = state.products.find((p) => p.id === productId);
      if (!target) return state;
      const newStock = Math.max(0, target.stock + delta);
      const adj: StockAdjustment = {
        id: `sa-${Date.now()}`,
        date: new Date().toISOString(),
        productId,
        productName: target.name,
        sku: target.sku,
        type,
        quantityDelta: delta,
        previousStock: target.stock,
        newStock,
        user: 'Elena Rostova',
        note,
      };
      return {
        products: state.products.map((p) =>
          p.id === productId ? { ...p, stock: newStock } : p
        ),
        stockAdjustments: [adj, ...state.stockAdjustments],
      };
    }),

  addSupplier: (supplier) =>
    set((state) => ({
      suppliers: [{ ...supplier, id: `sup-${Date.now()}` }, ...state.suppliers],
    })),

  addPurchaseOrder: (po) =>
    set((state) => ({
      purchaseOrders: [{ ...po, id: `po-${Date.now()}` }, ...state.purchaseOrders],
    })),

  updatePurchaseStatus: (id, status) =>
    set((state) => ({
      purchaseOrders: state.purchaseOrders.map((po) =>
        po.id === id ? { ...po, status } : po
      ),
    })),

  addExpense: (expense) =>
    set((state) => ({
      expenses: [{ ...expense, id: `ex-${Date.now()}` }, ...state.expenses],
    })),

  refundTransaction: (id) =>
    set((state) => ({
      transactions: state.transactions.map((tx) =>
        tx.id === id ? { ...tx, status: 'refunded' } : tx
      ),
    })),

  triggerSync: () => {
    set({ syncStatus: 'syncing' });
    setTimeout(() => {
      set({
        syncStatus: 'synced',
        lastSyncedAt: new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }),
      });
    }, 900);
  },
    }),
    {
      name: 'remuwa-pos-storage',
    }
  )
);
