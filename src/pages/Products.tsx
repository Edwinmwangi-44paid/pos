import React, { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Dialog,
  Input,
  Label,
  Select,
  TableWrapper,
  Td,
  Th,
} from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';
import { ProductCategory } from '@/types';
import { PRODUCT_NAME_OPTIONS } from '@/data/productOptions';
import { formatCurrency } from '@/lib/utils';

export function Products() {
  const { products, suppliers, addProduct } = useAppStore();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [open, setOpen] = useState(false);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Wine');
  const [size, setSize] = useState('750ml');
  const [costPrice, setCostPrice] = useState('');
  const [sellPrice, setSellPrice] = useState('');
  const [stock, setStock] = useState('12');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !sku.trim()) return;
    addProduct({
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      barcode: String(Date.now()).slice(-13),
      brand: brand.trim() || 'House Selection',
      category,
      size: size || '750ml',
      abv: category === 'Mixers & Soft Drinks' ? '0%' : '40%',
      costPrice: Number(costPrice) || 0,
      sellPrice: Number(sellPrice) || 0,
      stock: Number(stock) || 0,
      reorderLevel: 8,
      supplierId: suppliers[0]?.id ?? 'sup-1',
      unit: 'Bottle',
      taxRate: 8,
    });
    setOpen(false);
    setName('');
    setSku('');
    setBrand('');
    setCostPrice('');
    setSellPrice('');
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search drink name, code, brand..."
              className="pl-8"
            />
          </div>
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="Wine">Wine</option>
            <option value="Spirits">Spirits</option>
            <option value="Champagne & Sparkling">Champagne &amp; Sparkling</option>
            <option value="Beer & Cider">Beer &amp; Cider</option>
            <option value="Liqueurs">Liqueurs</option>
            <option value="Mixers & Soft Drinks">Mixers &amp; Soft Drinks</option>
          </Select>
        </div>

        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="w-3.5 h-3.5" />
          Add Product
        </Button>
      </div>

      <Card>
        <TableWrapper>
          <thead>
            <tr>
              <Th>Item Code</Th>
              <Th>Product Name</Th>
              <Th>Category</Th>
              <Th>Size / ABV</Th>
              <Th className="text-right">Cost</Th>
              <Th className="text-right">Price</Th>
              <Th className="text-right">Margin</Th>
              <Th className="text-right">Stock</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const margin =
                p.sellPrice > 0 ? ((p.sellPrice - p.costPrice) / p.sellPrice) * 100 : 0;
              return (
                <tr key={p.id} className="hover:bg-slate-50">
                  <Td className="font-numeric text-muted">{p.sku}</Td>
                  <Td>
                    <div className="font-medium text-ink">{p.name}</div>
                    <div className="text-[10px] text-muted">{p.brand}</div>
                  </Td>
                  <Td>{p.category}</Td>
                  <Td className="font-numeric text-muted">
                    {p.size} · {p.abv}
                  </Td>
                  <Td className="text-right font-numeric">{formatCurrency(p.costPrice)}</Td>
                  <Td className="text-right font-numeric font-medium">
                    {formatCurrency(p.sellPrice)}
                  </Td>
                  <Td className="text-right font-numeric text-success">
                    {margin.toFixed(1)}%
                  </Td>
                  <Td className="text-right font-numeric font-medium">{p.stock}</Td>
                  <Td>
                    <Badge
                      variant={
                        p.stock === 0
                          ? 'danger'
                          : p.stock <= p.reorderLevel
                          ? 'warning'
                          : 'success'
                      }
                    >
                      {p.stock === 0
                        ? 'Out'
                        : p.stock <= p.reorderLevel
                        ? 'Low'
                        : 'In Stock'}
                    </Badge>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrapper>
      </Card>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Add New Product"
        description="Add a new drink to your shop catalog."
      >
        <form onSubmit={handleAdd} className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="col-span-2">
              <Label>Product Name</Label>
              <Select
                className="w-full"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              >
                <option value="">Select a product...</option>
                {PRODUCT_NAME_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Item Code</Label>
              <Input value={sku} onChange={(e) => setSku(e.target.value)} required />
            </div>
            <div>
              <Label>Brand</Label>
              <Input value={brand} onChange={(e) => setBrand(e.target.value)} />
            </div>
            <div>
              <Label>Category</Label>
              <Select
                className="w-full"
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
              >
                <option value="Wine">Wine</option>
                <option value="Spirits">Spirits</option>
                <option value="Champagne & Sparkling">Champagne &amp; Sparkling</option>
                <option value="Beer & Cider">Beer &amp; Cider</option>
                <option value="Liqueurs">Liqueurs</option>
                <option value="Mixers & Soft Drinks">Mixers &amp; Soft Drinks</option>
              </Select>
            </div>
            <div>
              <Label>Size</Label>
              <Input value={size} onChange={(e) => setSize(e.target.value)} />
            </div>
            <div>
              <Label>Cost Price (KSh)</Label>
              <Input
                type="number"
                step="0.01"
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
                required
              />
            </div>
            <div>
              <Label>Sell Price (KSh)</Label>
              <Input
                type="number"
                step="0.01"
                value={sellPrice}
                onChange={(e) => setSellPrice(e.target.value)}
                required
              />
            </div>
            <div>
              <Label>Opening Stock</Label>
              <Input
                type="number"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Product</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
