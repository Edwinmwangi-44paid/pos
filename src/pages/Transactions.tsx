import React, { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { Badge, Button, Card, Input, TableWrapper, Td, Th } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';
import { formatCurrency, formatShortDate, formatTime } from '@/lib/utils';

export function Transactions() {
  const { transactions, refundTransaction } = useAppStore();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return transactions;
    return transactions.filter(
      (tx) =>
        tx.receiptNo.toLowerCase().includes(q) ||
        tx.customerName.toLowerCase().includes(q) ||
        tx.paymentMethod.toLowerCase().includes(q)
    );
  }, [transactions, search]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="relative w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search receipt, customer, method..."
            className="pl-8"
          />
        </div>
        <div className="text-[11px] text-muted font-numeric">
          {filtered.length} transactions
        </div>
      </div>

      <Card>
        <TableWrapper>
          <thead>
            <tr>
              <Th>Receipt #</Th>
              <Th>Date &amp; Time</Th>
              <Th>Customer</Th>
              <Th>Cashier</Th>
              <Th className="text-right">Items</Th>
              <Th>Method</Th>
              <Th className="text-right">Subtotal</Th>
              <Th className="text-right">Tax</Th>
              <Th className="text-right">Total</Th>
              <Th>Status</Th>
              <Th className="text-right">Action</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((tx) => (
              <tr key={tx.id} className="hover:bg-slate-50">
                <Td className="font-numeric font-medium">{tx.receiptNo}</Td>
                <Td className="font-numeric text-muted">
                  {formatShortDate(tx.timestamp)} {formatTime(tx.timestamp)}
                </Td>
                <Td>{tx.customerName}</Td>
                <Td className="text-muted">{tx.cashier}</Td>
                <Td className="text-right font-numeric">{tx.itemsCount}</Td>
                <Td>{tx.paymentMethod}</Td>
                <Td className="text-right font-numeric">{formatCurrency(tx.subtotal)}</Td>
                <Td className="text-right font-numeric text-muted">{formatCurrency(tx.tax)}</Td>
                <Td className="text-right font-numeric font-semibold">
                  {formatCurrency(tx.total)}
                </Td>
                <Td>
                  <Badge
                    variant={
                      tx.status === 'completed'
                        ? 'success'
                        : tx.status === 'refunded'
                        ? 'warning'
                        : 'danger'
                    }
                  >
                    {tx.status}
                  </Badge>
                </Td>
                <Td className="text-right">
                  {tx.status === 'completed' ? (
                    <Button
                      size="xs"
                      variant="secondary"
                      onClick={() => refundTransaction(tx.id)}
                    >
                      <RotateCcw className="w-3 h-3" />
                      Refund
                    </Button>
                  ) : (
                    <span className="text-[10px] text-muted">—</span>
                  )}
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrapper>
      </Card>
    </div>
  );
}
