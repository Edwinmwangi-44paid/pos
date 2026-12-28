import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Dialog,
  Input,
  Label,
  TableWrapper,
  Td,
  Th,
} from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';
import { formatCurrency } from '@/lib/utils';

export function Suppliers() {
  const { suppliers, addSupplier } = useAppStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addSupplier({
      name: name.trim(),
      contactPerson: contactPerson.trim() || 'Account Rep',
      phone: phone.trim() || '+1 (555) 000-0000',
      email: email.trim() || 'orders@supplier.example',
      category: category.trim() || 'General Beverages',
      balanceOwed: 0,
      leadTimeDays: 3,
      status: 'active',
    });
    setOpen(false);
    setName('');
    setContactPerson('');
    setPhone('');
    setEmail('');
    setCategory('');
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-[11px] text-muted">
          {suppliers.filter((s) => s.status === 'active').length} active distributors
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="w-3.5 h-3.5" />
          Add Supplier
        </Button>
      </div>

      <Card>
        <TableWrapper>
          <thead>
            <tr>
              <Th>Supplier Name</Th>
              <Th>Contact</Th>
              <Th>Phone</Th>
              <Th>Email</Th>
              <Th>Category</Th>
              <Th className="text-right">Lead Time</Th>
              <Th className="text-right">Balance Owed</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {suppliers.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50">
                <Td className="font-medium text-ink">{s.name}</Td>
                <Td>{s.contactPerson}</Td>
                <Td className="font-numeric text-muted">{s.phone}</Td>
                <Td className="text-muted">{s.email}</Td>
                <Td>{s.category}</Td>
                <Td className="text-right font-numeric">{s.leadTimeDays}d</Td>
                <Td className="text-right font-numeric font-medium">
                  {formatCurrency(s.balanceOwed)}
                </Td>
                <Td>
                  <Badge variant={s.status === 'active' ? 'success' : 'neutral'}>
                    {s.status}
                  </Badge>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrapper>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} title="Add Supplier">
        <form onSubmit={handleAdd} className="space-y-3">
          <div>
            <Label>Company Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <Label>Contact Person</Label>
              <Input
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
              />
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>
          <div>
            <Label>Email</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <Label>Category</Label>
            <Input value={category} onChange={(e) => setCategory(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Supplier</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
