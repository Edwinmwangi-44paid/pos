import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  DollarSign,
  ReceiptText,
  TrendingUp,
  Wallet,
  Boxes,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  TableWrapper,
  Td,
  Th,
} from '@/components/ui';
import { paymentBreakdownData, salesChartData } from '@/data/mockData';
import { useAppStore } from '@/store/useAppStore';
import { cn, formatCurrency, formatTime } from '@/lib/utils';

type RangeKey = 'daily' | 'weekly' | 'monthly';

export function Dashboard() {
  const [range, setRange] = useState<RangeKey>('daily');
  const { transactions, expenses, products } = useAppStore();

  const metrics = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const weekAgo = new Date(now.getTime() - 7 * 86400000);
    const monthAgo = new Date(now.getTime() - 30 * 86400000);

    const inRange = (iso: string) => {
      if (range === 'daily') return iso.slice(0, 10) === todayStr;
      const d = new Date(iso);
      return range === 'weekly' ? d >= weekAgo : d >= monthAgo;
    };

    const completed = transactions.filter(
      (t) => t.status === 'completed' && inRange(t.timestamp)
    );
    const sales = completed.reduce((s, t) => s + t.total, 0);
    const cost = completed.reduce((s, t) => s + t.costTotal, 0);
    const grossProfit = sales - cost;
    const marginPct = sales > 0 ? (grossProfit / sales) * 100 : 0;
    const txCount = completed.length;
    const opExpenses = expenses
      .filter((e) => inRange(e.date))
      .reduce((s, e) => s + e.amount, 0);
    const inventoryValue = products.reduce(
      (s, p) => s + p.costPrice * p.stock,
      0
    );
    const lowStock = products.filter((p) => p.stock <= p.reorderLevel);

    return {
      sales,
      grossProfit,
      marginPct,
      txCount,
      opExpenses,
      inventoryValue,
      lowStock,
    };
  }, [transactions, expenses, products, range]);

  const livePaymentBreakdown = useMemo(() => {
    const completed = transactions.filter((t) => t.status === 'completed');
    const total = completed.reduce((s, t) => s + t.total, 0);
    const methods = [
      { name: 'M-Pesa', color: '#16A36A' },
      { name: 'Cash', color: '#2563EB' },
      { name: 'Card', color: '#D97706' },
    ] as const;

    return methods.map((m) => {
      const sum = completed
        .filter((t) => t.paymentMethod === m.name)
        .reduce((s, t) => s + t.total, 0);
      const value = total > 0 ? Math.round((sum / total) * 100) : 0;
      return { name: m.name, value, amount: sum, color: m.color };
    });
  }, [transactions]);

  const kpiCards = [//this for kpi cards purpose
    {
      label: range === 'daily' ? "Today's Sales" : range === 'weekly' ? 'Weekly Sales' : 'Monthly Sales',
      value: formatCurrency(metrics.sales),
      sub: '+8.4% vs prev',
      subTone: 'text-success',
      icon: DollarSign,
      accent: 'text-brand bg-blue-50',
    },
    {
      label: 'Total Transactions',
      value: String(metrics.txCount),
      sub: `Avg ${formatCurrency(metrics.txCount ? metrics.sales / metrics.txCount : 0)}`,
      subTone: 'text-muted',
      icon: ReceiptText,
      accent: 'text-slate-700 bg-slate-100',
    },
    {
      label: 'Gross Profit',
      value: formatCurrency(metrics.grossProfit),
      sub: `${metrics.marginPct.toFixed(1)}% margin`,
      subTone: 'text-success',
      icon: TrendingUp,
      accent: 'text-success bg-emerald-50',
    },
    {
      label: 'Operating Expenses',
      value: formatCurrency(metrics.opExpenses),
      sub: 'Logged costs',
      subTone: 'text-warning',
      icon: Wallet,
      accent: 'text-warning bg-amber-50',
    },
    {
      label: 'Inventory Value',
      value: formatCurrency(metrics.inventoryValue),
      sub: `${products.length} products in catalog`,
      subTone: 'text-muted',
      icon: Boxes,
      accent: 'text-brand bg-blue-50',
    },
  ];

  const chartData = salesChartData[range];

  return (
    <div className="space-y-3">
      {/* Filter Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 bg-white border border-borderline rounded p-0.5">
          {(['daily', 'weekly', 'monthly'] as RangeKey[]).map((key) => (
            <button
              key={key}
              onClick={() => setRange(key)}
              className={cn(
                'px-2.5 py-1 rounded text-[11px] font-medium capitalize transition-colors',
                range === key
                  ? 'bg-brand text-white'
                  : 'text-muted hover:text-ink hover:bg-slate-50'
              )}
            >
              {key}
            </button>
          ))}
        </div>

        <Link to="/pos">
          <Button size="sm">
            Open POS Checkout
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </Link>
      </div>

      {/* Compact KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className="p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-medium uppercase tracking-wide text-muted truncate">
                    {kpi.label}
                  </div>
                  <div className="mt-1 text-[16px] font-semibold font-numeric text-ink leading-tight">
                    {kpi.value}
                  </div>
                  <div className={cn('mt-1 text-[10px] font-medium', kpi.subTone)}>
                    {kpi.sub}
                  </div>
                </div>
                <div
                  className={cn(
                    'w-7 h-7 rounded flex items-center justify-center shrink-0',
                    kpi.accent
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Sales &amp; Gross Profit Performance</CardTitle>
            <span className="text-[10px] text-muted uppercase">{range} view</span>
          </CardHeader>
          <CardContent className="pt-3 pb-2">
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.14} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                    </linearGradient>
                  </defs>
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
                      padding: '6px 10px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="sales"
                    name="Sales (KSh)"
                    stroke="#2563EB"
                    strokeWidth={1.75}
                    fillOpacity={1}
                    fill="url(#salesFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="profit"
                    name="Gross Profit (KSh)"
                    stroke="#16A36A"
                    strokeWidth={1.5}
                    fill="transparent"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Breakdown</CardTitle>
            <span className="text-[10px] text-muted">Share %</span>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-[145px] w-full">
              {livePaymentBreakdown.every((item) => item.value === 0) ? (
                <div className="h-full flex items-center justify-center text-[11px] text-muted">
                  No sales recorded yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={livePaymentBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={62}
                      paddingAngle={2}
                    >
                      {livePaymentBreakdown.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: number) => `${val}%`}
                      contentStyle={{
                        fontSize: 11,
                        borderColor: '#E2E8F0',
                        borderRadius: 4,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="grid grid-cols-3 gap-1.5 mt-2">
              {livePaymentBreakdown.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between px-2 py-1 rounded bg-slate-50 border border-borderline text-[11px]"
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate">{item.name}</span>
                  </span>
                  <span className="font-numeric font-medium">{item.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Recent Transactions & Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <Link to="/transactions" className="text-[11px] font-medium text-brand hover:underline">
              View all
            </Link>
          </CardHeader>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Receipt</Th>
                <Th>Time</Th>
                <Th>Customer</Th>
                <Th>Method</Th>
                <Th className="text-right">Total</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {transactions.slice(0, 6).map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50">
                  <Td className="font-numeric font-medium">{tx.receiptNo}</Td>
                  <Td className="font-numeric text-muted">{formatTime(tx.timestamp)}</Td>
                  <Td>{tx.customerName}</Td>
                  <Td>{tx.paymentMethod}</Td>
                  <Td className="text-right font-numeric font-medium">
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
                </tr>
              ))}
            </tbody>
          </TableWrapper>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-warning" />
              Low-Stock Alerts
            </CardTitle>
            <Link to="/inventory" className="text-[11px] font-medium text-brand hover:underline">
              Restock
            </Link>
          </CardHeader>
          <div className="divide-y divide-borderline">
            {metrics.lowStock.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="px-3.5 py-2 flex items-center justify-between gap-2 hover:bg-slate-50"
              >
                <div className="min-w-0">
                  <div className="text-[11.5px] font-medium text-ink truncate">
                    {item.name}
                  </div>
                  <div className="text-[10px] font-numeric text-muted">
                    {item.sku} · Reorder {item.reorderLevel}
                  </div>
                </div>
                <Badge variant={item.stock === 0 ? 'danger' : 'warning'}>
                  <span className="font-numeric">
                    {item.stock === 0 ? 'OUT' : `${item.stock} left`}
                  </span>
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
