import React, { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  CardTitle,
  Dialog,
  Input,
  Label,
  Select,
  TableWrapper,
  Td,
  Th,
} from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';
import { StockAdjustment } from '@/types';
import { formatCurrency, formatShortDate } from '@/lib/utils';

export function Inventory() {
  const { products, stockAdjustments, adjustStock } = useAppStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [delta, setDelta] = useState('1');
  const [type, setType] = useState<StockAdjustment['type']>('restock');
  const [note, setNote] = useState('');

  const selectedProduct = products.find((p) => p.id === selectedId);

  const handleAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    const raw = parseInt(delta, 10) || 0;
    const signed = type === 'breakage' || type === 'shrinkage' ? -Math.abs(raw) : raw;
    adjustStock(selectedId, signed, type, note || 'Manual adjustment');
    setSelectedId(null);
    setDelta('1');
    setNote('');
  };

  return (
    <div className="space-y-3">
      <Card>
        <CardHeader>
          <CardTitle>Current Stock Levels</CardTitle>
          <span className="text-[10px] text-muted">
            {products.filter((p) => p.stock <= p.reorderLevel).length} items need reorder
          </span>
        </CardHeader>
        <TableWrapper>
          <thead>
            <tr>
              <Th>Item Code</Th>
              <Th>Product</Th>
              <Th className="text-right">In Stock</Th>
              <Th className="text-right">Reorder Level</Th>
              <Th className="text-right">Stock Value (Cost)</Th>
              <Th>Status</Th>
              <Th className="text-right">Action</Th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <Td className="font-numeric text-muted">{p.sku}</Td>
                <Td className="font-medium">{p.name}</Td>
                <Td className="text-right font-numeric font-semibold">{p.stock}</Td>
                <Td className="text-right font-numeric text-muted">{p.reorderLevel}</Td>
                <Td className="text-right font-numeric">
                  {formatCurrency(p.costPrice * p.stock)}
                </Td>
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
                      ? 'Out of Stock'
                      : p.stock <= p.reorderLevel
                      ? 'Low Stock'
                      : 'Optimal'}
                  </Badge>
                </Td>
                <Td className="text-right">
                  <Button
                    size="xs"
                    variant="secondary"
                    onClick={() => setSelectedId(p.id)}
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                    Adjust
                  </Button>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrapper>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Stock Adjustments</CardTitle>
        </CardHeader>
        <TableWrapper>
          <thead>
            <tr>
              <Th>Date</Th>
              <Th>Item Code</Th>
              <Th>Product</Th>
              <Th>Type</Th>
              <Th className="text-right">Delta</Th>
              <Th className="text-right">New Stock</Th>
              <Th>Note</Th>
            </tr>
          </thead>
          <tbody>
            {stockAdjustments.map((adj) => (
              <tr key={adj.id} className="hover:bg-slate-50">
                <Td className="font-numeric text-muted">{formatShortDate(adj.date)}</Td>
                <Td className="font-numeric text-muted">{adj.sku}</Td>
                <Td className="font-medium">{adj.productName}</Td>
                <Td>
                  <Badge variant={adj.quantityDelta >= 0 ? 'success' : 'warning'}>
                    {adj.type}
                  </Badge>
                </Td>
                <Td
                  className={`text-right font-numeric font-medium ${
                    adj.quantityDelta >= 0 ? 'text-success' : 'text-danger'
                  }`}
                >
                  {adj.quantityDelta > 0 ? `+${adj.quantityDelta}` : adj.quantityDelta}
                </Td>
                <Td className="text-right font-numeric">{adj.newStock}</Td>
                <Td className="text-muted">{adj.note}</Td>
              </tr>
            ))}
          </tbody>
        </TableWrapper>
      </Card>

      <Dialog
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedId(null)}
        title="Adjust Stock Level"
        description={selectedProduct ? `${selectedProduct.name} (Current: ${selectedProduct.stock})` : ''}
      >
        <form onSubmit={handleAdjust} className="space-y-3">
          <div>
            <Label>Adjustment Type</Label>
            <Select
              className="w-full"
              value={type}
              onChange={(e) => setType(e.target.value as StockAdjustment['type'])}
            >
              <option value="restock">Restock (+)</option>
              <option value="audit">Cycle Count / Audit</option>
              <option value="breakage">Breakage (-)</option>
              <option value="shrinkage">Shrinkage (-)</option>
            </Select>
          </div>
          <div>
            <Label>Quantity</Label>
            <Input
              type="number"
              value={delta}
              onChange={(e) => setDelta(e.target.value)}
              required
            />
          </div>
          <div>
            <Label>Reason / Note</Label>
            <Input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Received delivery batch"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setSelectedId(null)}>
              Cancel
            </Button>
            <Button type="submit">Apply Adjustment</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
