import React, { useMemo, useState } from 'react';
import {
  Search,
  Barcode,
  Plus,
  Minus,
  Trash2,
  PauseCircle,
  PlayCircle,
  CreditCard,
  Banknote,
  Smartphone,
  Split,
  CheckCircle2,
  X,
  User,
} from 'lucide-react';
import { Badge, Button, Dialog, Input } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';
import { PaymentMethod, ProductCategory, Transaction } from '@/types';
import { cn, formatCurrency } from '@/lib/utils';

const CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'Wine',
  'Spirits',
  'Champagne & Sparkling',
  'Beer & Cider',
  'Liqueurs',
  'Mixers & Soft Drinks',
];

export function POS() {
  const {
    products,
    cart,
    heldOrders,
    cartDiscount,
    customerName,
    addToCart,
    updateCartQty,
    removeFromCart,
    setCartDiscount,
    setCustomerName,
    clearCart,
    holdCurrentOrder,
    recallHeldOrder,
    deleteHeldOrder,
    completeSale,
  } = useAppStore();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | ProductCategory>('All');
  const [payDialogOpen, setPayDialogOpen] = useState(false);
  const [heldDialogOpen, setHeldDialogOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Card');
  const [amountTendered, setAmountTendered] = useState('');
  const [lastReceipt, setLastReceipt] = useState<Transaction | null>(null);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const catMatch = category === 'All' || p.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    });
  }, [products, query, category]);

  const subtotal = useMemo(
    () => cart.reduce((s, item) => s + item.product.sellPrice * item.quantity, 0),
    [cart]
  );
  const discountAmount = subtotal * (cartDiscount / 100);
  const taxable = subtotal - discountAmount;
  const tax = taxable * 0.08;
  const total = taxable + tax;
  const tenderedNum = parseFloat(amountTendered) || 0;
  const changeDue = Math.max(0, tenderedNum - total);

  const handleBarcodeKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    const q = query.trim().toLowerCase();
    if (!q) return;
    const exact = products.find(
      (p) => p.barcode.toLowerCase() === q || p.sku.toLowerCase() === q
    );
    if (exact) {
      addToCart(exact);
      setQuery('');
    }
  };

  const handleConfirmPayment = () => {
    const tx = completeSale(paymentMethod);
    setPayDialogOpen(false);
    setAmountTendered('');
    setLastReceipt(tx);
  };

  return (
    <div className="h-full flex overflow-hidden">
      {/* Left: Catalog Area */}
      <div className="flex-1 flex flex-col min-w-0 border-r border-borderline bg-app">
        {/* Search & Filter Bar */}
        <div className="p-3 bg-white border-b border-borderline space-y-2.5">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleBarcodeKeyDown}
                placeholder="Scan barcode or search product name, SKU, brand (Press Enter to add)..."
                className="pl-8 pr-8"
              />
              <Barcode className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>

            <Button
              variant="secondary"
              size="default"
              onClick={() => setHeldDialogOpen(true)}
            >
              <PlayCircle className="w-3.5 h-3.5 text-brand" />
              Held ({heldOrders.length})
            </Button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={cn(
                  'px-2.5 py-1 rounded border text-[11px] font-medium whitespace-nowrap transition-colors',
                  category === cat
                    ? 'bg-sidebar text-white border-sidebar'
                    : 'bg-white text-muted border-borderline hover:text-ink hover:bg-slate-50'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto p-3">
          {filteredProducts.length === 0 ? (
            <div className="h-40 flex items-center justify-center text-[12px] text-muted">
              No products match your search.
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2">
              {filteredProducts.map((product) => {
                const isOut = product.stock === 0;
                const isLow = product.stock > 0 && product.stock <= product.reorderLevel;
                const inCart = cart.find((c) => c.product.id === product.id);
                return (
                  <button
                    key={product.id}
                    onClick={() => addToCart(product)}
                    disabled={isOut}
                    className={cn(
                      'text-left p-2.5 rounded-md border bg-white transition-all flex flex-col justify-between min-h-[104px]',
                      isOut
                        ? 'opacity-55 cursor-not-allowed border-borderline'
                        : 'hover:border-brand hover:bg-blue-50/20 border-borderline active:scale-[0.99]',
                      inCart && 'border-brand ring-1 ring-brand/30'
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-[10px] font-numeric text-muted truncate">
                          {product.sku}
                        </span>
                        <Badge
                          variant={isOut ? 'danger' : isLow ? 'warning' : 'success'}
                          className="text-[9px] px-1 py-0"
                        >
                          <span className="font-numeric">
                            {isOut ? 'OUT' : `${product.stock}`}
                          </span>
                        </Badge>
                      </div>
                      <div className="text-[12px] font-medium text-ink leading-snug line-clamp-2">
                        {product.name}
                      </div>
                    </div>

                    <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] text-muted">
                        {product.size} · {product.abv}
                      </span>
                      <span className="text-[12.5px] font-numeric font-semibold text-ink">
                        {formatCurrency(product.sellPrice)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right: Checkout Cart Panel */}
      <aside className="w-[340px] xl:w-[370px] shrink-0 bg-white flex flex-col h-full">
        {/* Customer Header */}
        <div className="px-3 py-2.5 border-b border-borderline flex items-center gap-2">
          <div className="relative flex-1">
            <User className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <Input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Customer name..."
              className="pl-8 h-7 text-[11px]"
            />
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={holdCurrentOrder}
            disabled={cart.length === 0}
            title="Hold current order"
          >
            <PauseCircle className="w-3.5 h-3.5" />
            Hold
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={clearCart}
            disabled={cart.length === 0}
            title="Clear cart"
          >
            <Trash2 className="w-3.5 h-3.5 text-danger" />
          </Button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto divide-y divide-borderline">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center p-6 text-center text-muted">
              <Barcode className="w-8 h-8 text-slate-300 mb-2" />
              <div className="text-[12px] font-medium text-ink">Cart is empty</div>
              <div className="text-[11px] mt-0.5">
                Scan a barcode or click any product to start checkout.
              </div>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.product.id} className="px-3 py-2 flex items-center gap-2">
                <div className="flex-1 min-w-0">
                  <div className="text-[11.5px] font-medium text-ink truncate">
                    {item.product.name}
                  </div>
                  <div className="text-[10px] font-numeric text-muted">
                    {formatCurrency(item.product.sellPrice)} × {item.quantity} · {item.product.size}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                    className="w-6 h-6 rounded border border-borderline flex items-center justify-center hover:bg-slate-50"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-6 text-center text-[11.5px] font-numeric font-medium">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                    className="w-6 h-6 rounded border border-borderline flex items-center justify-center hover:bg-slate-50"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                <div className="w-16 text-right font-numeric text-[11.5px] font-semibold shrink-0">
                  {formatCurrency(item.product.sellPrice * item.quantity)}
                </div>

                <button
                  onClick={() => removeFromCart(item.product.id)}
                  className="text-slate-400 hover:text-danger p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Totals & Checkout CTA */}
        <div className="border-t border-borderline bg-slate-50/70 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="text-muted">Discount (%)</span>
            <Input
              type="number"
              min={0}
              max={100}
              value={cartDiscount}
              onChange={(e) => setCartDiscount(Number(e.target.value) || 0)}
              className="w-16 h-6 text-right font-numeric text-[11px] px-1.5"
            />
          </div>

          <div className="space-y-1 text-[11.5px]">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span className="font-numeric">{formatCurrency(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-success">
                <span>Discount ({cartDiscount}%)</span>
                <span className="font-numeric">-{formatCurrency(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-muted">
              <span>Tax (8%)</span>
              <span className="font-numeric">{formatCurrency(tax)}</span>
            </div>
            <div className="flex justify-between items-baseline pt-1.5 border-t border-borderline">
              <span className="text-[12px] font-semibold text-ink">Total Due</span>
              <span className="text-[18px] font-numeric font-bold text-ink">
                {formatCurrency(total)}
              </span>
            </div>
          </div>

          <Button
            className="w-full h-9 text-[12px] font-semibold"
            disabled={cart.length === 0}
            onClick={() => {
              setAmountTendered(total.toFixed(2));
              setPayDialogOpen(true);
            }}
          >
            Charge {formatCurrency(total)}
          </Button>
        </div>
      </aside>

      {/* Payment Dialog */}
      <Dialog
        open={payDialogOpen}
        onClose={() => setPayDialogOpen(false)}
        title="Complete Checkout"
        description={`Total due: ${formatCurrency(total)} for ${customerName}`}
      >
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { key: 'Card', icon: CreditCard },
                { key: 'Cash', icon: Banknote },
                { key: 'Mobile Money', icon: Smartphone },
                { key: 'Split', icon: Split },
              ] as { key: PaymentMethod; icon: React.ElementType }[]
            ).map(({ key, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setPaymentMethod(key)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded border text-[12px] font-medium transition-colors',
                  paymentMethod === key
                    ? 'border-brand bg-blue-50 text-brand'
                    : 'border-borderline text-ink hover:bg-slate-50'
                )}
              >
                <Icon className="w-4 h-4" />
                {key}
              </button>
            ))}
          </div>

          {paymentMethod === 'Cash' && (
            <div className="space-y-2 p-2.5 rounded bg-slate-50 border border-borderline">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-muted">Cash Tendered</span>
                <Input
                  type="number"
                  step="0.01"
                  value={amountTendered}
                  onChange={(e) => setAmountTendered(e.target.value)}
                  className="w-28 h-7 text-right font-numeric"
                />
              </div>
              <div className="flex items-center justify-between text-[12px] font-semibold">
                <span>Change Due</span>
                <span className="font-numeric text-success">
                  {formatCurrency(changeDue)}
                </span>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setPayDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="success" onClick={handleConfirmPayment}>
              <CheckCircle2 className="w-3.5 h-3.5" />
              Confirm Payment
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Held Orders Dialog */}
      <Dialog
        open={heldDialogOpen}
        onClose={() => setHeldDialogOpen(false)}
        title="Held Orders"
        description="Recall or remove paused checkout carts."
      >
        {heldOrders.length === 0 ? (
          <div className="py-6 text-center text-[11.5px] text-muted">
            No held orders right now.
          </div>
        ) : (
          <div className="space-y-2">
            {heldOrders.map((h) => (
              <div
                key={h.id}
                className="flex items-center justify-between p-2.5 rounded border border-borderline bg-slate-50"
              >
                <div>
                  <div className="text-[12px] font-medium text-ink">
                    {h.label} · {h.customerName}
                  </div>
                  <div className="text-[10px] text-muted font-numeric">
                    {h.items.reduce((s, i) => s + i.quantity, 0)} items
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="xs"
                    onClick={() => {
                      recallHeldOrder(h.id);
                      setHeldDialogOpen(false);
                    }}
                  >
                    Recall
                  </Button>
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => deleteHeldOrder(h.id)}
                  >
                    <Trash2 className="w-3 h-3 text-danger" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Dialog>

      {/* Receipt Success Dialog */}
      <Dialog
        open={Boolean(lastReceipt)}
        onClose={() => setLastReceipt(null)}
        title="Sale Completed"
        description="Receipt generated and inventory updated."
      >
        {lastReceipt && (
          <div className="space-y-3">
            <div className="p-3 rounded bg-emerald-50 border border-emerald-200 flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-800">
                <CheckCircle2 className="w-4 h-4" />
                <span className="font-numeric font-semibold text-[12px]">
                  {lastReceipt.receiptNo}
                </span>
              </div>
              <span className="font-numeric font-bold text-[14px] text-emerald-900">
                {formatCurrency(lastReceipt.total)}
              </span>
            </div>
            <div className="text-[11.5px] space-y-1">
              <div className="flex justify-between">
                <span className="text-muted">Payment Method</span>
                <span className="font-medium">{lastReceipt.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Customer</span>
                <span className="font-medium">{lastReceipt.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Items Sold</span>
                <span className="font-numeric">{lastReceipt.itemsCount}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setLastReceipt(null)}>
                Print Receipt
              </Button>
              <Button onClick={() => setLastReceipt(null)}>New Sale</Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
