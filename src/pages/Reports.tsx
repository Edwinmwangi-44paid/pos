import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { salesChartData } from '@/data/mockData';
import { useAppStore } from '@/store/useAppStore';
import { formatCurrency } from '@/lib/utils';

export function Reports() {
  const { transactions, expenses, products } = useAppStore();

  const revenue = transactions
    .filter((t) => t.status === 'completed')
    .reduce((s, t) => s + t.total, 0);
  const cogs = transactions
    .filter((t) => t.status === 'completed')
    .reduce((s, t) => s + t.costTotal, 0);
  const grossProfit = revenue - cogs;
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const inventoryRetail = products.reduce((s, p) => s + p.sellPrice * p.stock, 0);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <Card className="p-3">
          <div className="text-[10px] uppercase tracking-wide text-muted font-medium">
            Gross Revenue (Sample)
          </div>
          <div className="mt-1 text-[16px] font-semibold font-numeric">
            {formatCurrency(revenue)}
          </div>
        </Card>
        <Card className="p-3">
          <div className="text-[10px] uppercase tracking-wide text-muted font-medium">
            Gross Profit
          </div>
          <div className="mt-1 text-[16px] font-semibold font-numeric text-success">
            {formatCurrency(grossProfit)}
          </div>
        </Card>
        <Card className="p-3">
          <div className="text-[10px] uppercase tracking-wide text-muted font-medium">
            Operating Expenses
          </div>
          <div className="mt-1 text-[16px] font-semibold font-numeric text-warning">
            {formatCurrency(totalExpenses)}
          </div>
        </Card>
        <Card className="p-3">
          <div className="text-[10px] uppercase tracking-wide text-muted font-medium">
            Inventory Retail Value
          </div>
          <div className="mt-1 text-[16px] font-semibold font-numeric text-brand">
            {formatCurrency(inventoryRetail)}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Weekly Sales vs. Gross Profit</CardTitle>
          <span className="text-[10px] text-muted">KSh</span>
        </CardHeader>
        <CardContent>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={salesChartData.weekly}
                margin={{ top: 5, right: 10, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: '#64748B' }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    fontSize: 11,
                    borderColor: '#E2E8F0',
                    borderRadius: 4,
                  }}
                />
                <Bar dataKey="sales" name="Sales" fill="#2563EB" radius={[2, 2, 0, 0]} />
                <Bar dataKey="profit" name="Profit" fill="#16A36A" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
