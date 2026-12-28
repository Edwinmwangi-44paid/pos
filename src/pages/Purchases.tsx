import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Badge, Button, Card, TableWrapper, Td, Th } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';
import { formatCurrency } from '@/lib/utils';

export function Purchases() {
  const { purchaseOrders, updatePurchaseStatus } = useAppStore();

  return (
    <div className="space-y-3">
      <Card>
        <TableWrapper>
          <thead>
            <tr>
              <Th>PO Number</Th>
              <Th>Supplier</Th>
              <Th>Order Date</Th>
              <Th>Expected</Th>
              <Th className="text-right">Units</Th>
              <Th className="text-right">Total Amount</Th>
              <Th>Status</Th>
              <Th className="text-right">Action</Th>
            </tr>
          </thead>
          <tbody>
            {purchaseOrders.map((po) => (
              <tr key={po.id} className="hover:bg-slate-50">
                <Td className="font-numeric font-medium">{po.poNumber}</Td>
                <Td>{po.supplierName}</Td>
                <Td className="font-numeric text-muted">{po.orderDate}</Td>
                <Td className="font-numeric text-muted">{po.expectedDate}</Td>
                <Td className="text-right font-numeric">{po.itemsCount}</Td>
                <Td className="text-right font-numeric font-medium">
                  {formatCurrency(po.totalAmount)}
                </Td>
                <Td>
                  <Badge
                    variant={
                      po.status === 'received'
                        ? 'success'
                        : po.status === 'partial'
                        ? 'warning'
                        : po.status === 'pending'
                        ? 'primary'
                        : 'danger'
                    }
                  >
                    {po.status}
                  </Badge>
                </Td>
                <Td className="text-right">
                  {po.status !== 'received' ? (
                    <Button
                      size="xs"
                      variant="secondary"
                      onClick={() => updatePurchaseStatus(po.id, 'received')}
                    >
                      <CheckCircle2 className="w-3 h-3 text-success" />
                      Mark Received
                    </Button>
                  ) : (
                    <span className="text-[10px] text-muted">Completed</span>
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
