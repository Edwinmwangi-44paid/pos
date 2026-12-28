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
    if (exact) {//this is for exact match  and add to cart
      addToCart(exact);
      setQuery('');
    }
  };

  const handleConfirmPayment = () => {
    const tx = completeSale(paymentMethod);
    setPayDialogOpen(false);//this is for paydialopen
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
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleBarcodeKeyDown}
                placeholder="Type drink name or scan barcode..."
                className="pl-9 pr-9 h-10 text-[13px]"
              />
              {query ? (
                <button
                  onClick={() => setQuery('')}
                  className="text-slate-400 hover:text-ink absolute right-3 top-1/2 -translate-y-1/2"
                  title="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : (
                <Barcode className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              )}
            </div>

            <Button
              variant="secondary"
              size="lg"
              onClick={() => setHeldDialogOpen(true)}
              className="h-10 px-3 text-[12px]"
            >
              <PlayCircle className="w-4 h-4 text-brand" />
              Saved Orders ({heldOrders.length})
            </Button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={cn(
                  'px-3 py-1.5 rounded border text-[12px] font-medium whitespace-nowrap transition-colors',
                  category === cat
                    ? 'bg-brand text-white border-brand'
                    : 'bg-white text-ink border-borderline hover:bg-slate-50'
                )}
              >
                {cat === 'All' ? 'All Drinks' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto p-3">
          {filteredProducts.length === 0 ? (
            <div className="h-40 flex flex-col items-center justify-center text-[13px] text-muted gap-2">
              <span>No drinks found.</span>
              <Button variant="secondary" size="sm" onClick={() => { setQuery(''); setCategory('All'); }}>
                Show All Drinks
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5">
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
                      'text-left p-3 rounded-md border bg-white transition-all flex flex-col justify-between min-h-[110px]',
                      isOut
                        ? 'opacity-50 cursor-not-allowed border-borderline'
                        : 'hover:border-brand hover:bg-blue-50/30 border-borderline active:scale-[0.98]',
                      inCart && 'border-brand bg-blue-50/40 ring-1 ring-brand/40'
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <Badge
                          variant={isOut ? 'danger' : isLow ? 'warning' : 'success'}
                          className="text-[10px] px-1.5 py-0.5"
                        >
                          {isOut ? 'Out of stock' : isLow ? `Only ${product.stock} left` : `${product.stock} available`}
                        </Badge>
                        {inCart && (
                          <span className="text-[10px] font-numeric font-bold text-white bg-brand rounded px-1.5 py-0.5">
                            {inCart.quantity} in cart
                          </span>
                        )}
                      </div>
                      <div className="text-[13px] font-semibold text-ink leading-snug line-clamp-2">
                        {product.name}
                      </div>
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] text-muted">{product.size}</span>
                      <span className="text-[15px] font-numeric font-bold text-ink">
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

      {/* Right: Checkout Cart Panel  - this for check ou */}
      <aside className="w-[360px] xl:w-[390px] shrink-0 bg-white flex flex-col h-full">
        {/* Cart Header */}
        <div className="px-3.5 py-3 border-b border-borderline flex items-center justify-between gap-2 bg-slate-50/60">
          <div className="text-[14px] font-semibold text-ink">
            Current Order
            {cart.length > 0 && (
              <span className="ml-1.5 text-[11px] font-numeric font-normal text-muted">
                ({cart.reduce((s, i) => s + i.quantity, 0)} items)
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="sm"
              onClick={holdCurrentOrder}
              disabled={cart.length === 0}
              title="Save this order for later"
            >
              <PauseCircle className="w-3.5 h-3.5" />
              Save
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={clearCart}
              disabled={cart.length === 0}
              title="Remove all items"
              className="text-danger hover:text-danger"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </Button>
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto divide-y divide-borderline">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center p-6 text-center text-muted">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
                <Plus className="w-6 h-6 text-slate-400" />
              </div>
              <div className="text-[13px] font-semibold text-ink">No items added yet</div>
              <div className="text-[11.5px] mt-1">
                Tap any drink on the left to add it to this order.
              </div>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.product.id} className="px-3.5 py-2.5 flex items-center gap-2.5">
                <div className="flex-1 min-w-0">
                  <div className="text-[12.5px] font-semibold text-ink truncate">
                    {item.product.name}
                  </div>
                  <div className="text-[11px] font-numeric text-muted">
                    {formatCurrency(item.product.sellPrice)} each
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                    className="w-8 h-8 rounded border border-borderline bg-slate-50 flex items-center justify-center hover:bg-slate-100 active:scale-95"
                    aria-label="Remove one"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center text-[13px] font-numeric font-bold">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                    className="w-8 h-8 rounded border border-borderline bg-slate-50 flex items-center justify-center hover:bg-slate-100 active:scale-95"
                    aria-label="Add one"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="w-16 text-right font-numeric text-[12.5px] font-bold shrink-0">
                  {formatCurrency(item.product.sellPrice * item.quantity)}
                </div>

                <button
                  onClick={() => removeFromCart(item.product.id)}
                  className="text-slate-400 hover:text-danger p-1"
                  aria-label="Delete item"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Totals & Checkout CTA */}
        <div className="border-t border-borderline bg-slate-50 p-3.5 space-y-2.5">
          <div className="relative">
            <User className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <Input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Customer name (optional)"
              className="pl-8 h-8 text-[11.5px] bg-white"
            />
          </div>

          <div className="space-y-1 text-[12px]">
            <div className="flex justify-between text-muted">
              <span>Items Total</span>
              <span className="font-numeric">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Tax (8%)</span>
              <span className="font-numeric">{formatCurrency(tax)}</span>
            </div>
            <div className="flex justify-between items-baseline pt-2 border-t border-borderline">
              <span className="text-[14px] font-bold text-ink">Total to Pay</span>
              <span className="text-[22px] font-numeric font-bold text-ink">
                {formatCurrency(total)}
              </span>
            </div>
          </div>

          <Button
            variant="success"
            className="w-full h-12 text-[15px] font-bold"
            disabled={cart.length === 0}
            onClick={() => {
              setAmountTendered(total.toFixed(2));
              setPayDialogOpen(true);
            }}
          >
            Pay Now · {formatCurrency(total)}
          </Button>
        </div>
      </aside>

      {/* Payment Dialog */}
      <Dialog
        open={payDialogOpen}
        onClose={() => setPayDialogOpen(false)}
        title="How is the customer paying?"
        description={`Total to pay: ${formatCurrency(total)}`}
      >
        <div className="space-y-3.5">
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                { key: 'Cash', label: 'Cash', icon: Banknote },
                { key: 'Card', label: 'Card', icon: CreditCard },
                { key: 'M-Pesa', label: 'M-Pesa', icon: Smartphone },
              ] as { key: PaymentMethod; label: string; icon: React.ElementType }[]
            ).map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setPaymentMethod(key)}
                className={cn(
                  'flex items-center gap-2.5 px-3.5 py-3 rounded-md border text-[13px] font-semibold transition-colors',
                  paymentMethod === key
                    ? 'border-brand bg-blue-50 text-brand ring-1 ring-brand/30'
                    : 'border-borderline text-ink hover:bg-slate-50'
                )}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {label}
              </button>
            ))}
          </div>

          {paymentMethod === 'Cash' && (
            <div className="space-y-2.5 p-3 rounded-md bg-slate-50 border border-borderline">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-medium text-ink">Cash Received</span>
                <Input
                  type="number"
                  step="0.01"
                  value={amountTendered}
                  onChange={(e) => setAmountTendered(e.target.value)}
                  className="w-28 h-8 text-right font-numeric font-bold text-[13px]"
                />
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                <Button
                  type="button"
                  size="xs"
                  variant="secondary"
                  onClick={() => setAmountTendered(total.toFixed(2))}
                >
                  Exact
                </Button>
                <Button
                  type="button"
                  size="xs"
                  variant="secondary"
                  onClick={() => setAmountTendered('500')}
                >
                  KSh 500
                </Button>
                <Button
                  type="button"
                  size="xs"
                  variant="secondary"
                  onClick={() => setAmountTendered('1000')}
                >
                  KSh 1,000
                </Button>
                <Button
                  type="button"
                  size="xs"
                  variant="secondary"
                  onClick={() => setAmountTendered('2000')}
                >
                  KSh 2,000
                </Button>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-borderline text-[13px] font-bold">
                <span>Give Change</span>
                <span className="font-numeric text-[16px] text-success">
                  {formatCurrency(changeDue)}
                </span>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="secondary" size="lg" onClick={() => setPayDialogOpen(false)}>
              Back
            </Button>
            <Button variant="success" size="lg" onClick={handleConfirmPayment} className="font-bold">
              <CheckCircle2 className="w-4 h-4" />
              Finish Sale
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
