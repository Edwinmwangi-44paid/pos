export type ProductCategory =
  | 'Wine'
  | 'Spirits'
  | 'Beer & Cider'
  | 'Champagne & Sparkling'
  | 'Mixers & Soft Drinks'
  | 'Liqueurs';

export type PaymentMethod = 'Cash' | 'Card' | 'Mobile Money' | 'Split';

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface Product {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  brand: string;
  category: ProductCategory;
  size: string;
  abv: string;
  costPrice: number;
  sellPrice: number;
  stock: number;
  reorderLevel: number;
  supplierId: string;
  unit: string;
  taxRate: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  discountPercent: number;
}

export interface HeldOrder {
  id: string;
  label: string;
  items: CartItem[];
  customerName: string;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  category: string;
  balanceOwed: number;
  leadTimeDays: number;
  status: 'active' | 'inactive';
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  orderDate: string;
  expectedDate: string;
  itemsCount: number;
  totalAmount: number;
  status: 'received' | 'pending' | 'partial' | 'cancelled';
}

export interface Transaction {
  id: string;
  receiptNo: string;
  timestamp: string;
  cashier: string;
  customerName: string;
  itemsCount: number;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  costTotal: number;
  paymentMethod: PaymentMethod;
  status: 'completed' | 'refunded' | 'voided';
}

export interface Expense {
  id: string;
  date: string;
  category: 'Rent' | 'Utilities' | 'Payroll' | 'Delivery' | 'Marketing' | 'Maintenance' | 'Supplies';
  description: string;
  paymentMethod: 'Bank Transfer' | 'Cash' | 'Card';
  amount: number;
  status: 'paid' | 'pending';
  reference: string;
}

export interface StockAdjustment {
  id: string;
  date: string;
  productId: string;
  productName: string;
  sku: string;
  type: 'restock' | 'sale' | 'breakage' | 'shrinkage' | 'audit';
  quantityDelta: number;
  previousStock: number;
  newStock: number;
  user: string;
  note: string;
}

export type SyncStatus = 'synced' | 'syncing' | 'offline';
