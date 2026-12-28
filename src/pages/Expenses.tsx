import React, { useState } from 'react';
import { Plus } from 'lucide-react';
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
import { Expense } from '@/types';
import { formatCurrency } from '@/lib/utils';

export function Expenses() {
  const { expenses, addExpense } = useAppStore();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<Expense['category']>('Utilities');
  const [description, setDescription] = useState('');
  const [paymentMethod, setPaymentMethod] =
    useState<Expense['paymentMethod']>('Bank Transfer');
  const [amount, setAmount] = useState('');

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !amount) return;
    addExpense({
      date: new Date().toISOString().slice(0, 10),
      category,
      description: description.trim(),
      paymentMethod,
      amount: Number(amount) || 0,
      status: 'paid',
      reference: `EXP-${String(Date.now()).slice(-4)}`,
    });
    setOpen(false);
    setDescription('');
    setAmount('');
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-[11px] text-muted">
          Total logged expenses:{' '}
          <span className="font-numeric font-semibold text-ink">
            {formatCurrency(totalExpenses)}
          </span>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="w-3.5 h-3.5" />
          Log Expense
        </Button>
      </div>

      <Card>
        <TableWrapper>
          <thead>
            <tr>
              <Th>Date</Th>
              <Th>Reference</Th>
              <Th>Category</Th>
              <Th>Description</Th>
              <Th>Method</Th>
              <Th className="text-right">Amount</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((ex) => (
              <tr key={ex.id} className="hover:bg-slate-50">
                <Td className="font-numeric text-muted">{ex.date}</Td>
                <Td className="font-numeric text-muted">{ex.reference}</Td>
                <Td className="font-medium">{ex.category}</Td>
                <Td>{ex.description}</Td>
                <Td className="text-muted">{ex.paymentMethod}</Td>
                <Td className="text-right font-numeric font-semibold">
                  {formatCurrency(ex.amount)}
                </Td>
                <Td>
                  <Badge variant={ex.status === 'paid' ? 'success' : 'warning'}>
                    {ex.status}
                  </Badge>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrapper>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} title="Log Operating Expense">
        <form onSubmit={handleAdd} className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <Label>Category</Label>
              <Select
                className="w-full"
                value={category}
                onChange={(e) => setCategory(e.target.value as Expense['category'])}
              >
                <option value="Rent">Rent</option>
                <option value="Electricity">Electricity</option>
                <option value="Transport">Transport</option>
                <option value="Salaries">Salaries</option>
                <option value="Utilities">Utilities</option>
                <option value="Other operating expenses">Other operating expenses</option>
              </Select>
            </div>
            <div>
              <Label>Payment Method</Label>
              <Select
                className="w-full"
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as Expense['paymentMethod'])
                }
              >
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
              </Select>
            </div>
          </div>
          <div>
            <Label>Description</Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>
          <div>
            <Label>Amount (KES)</Label>
            <Input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Expense</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
