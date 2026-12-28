import React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Wine,
  Boxes,
  Truck,
  ClipboardList,
  ReceiptText,
  Wallet,
  BarChart3,
  Settings,
  RefreshCw,
  CheckCircle2,
  WifiOff,
  Search,
  Bell,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';

const navItems = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Point of Sale', to: '/pos', icon: ShoppingCart },
  { label: 'Products', to: '/products', icon: Wine },
  { label: 'Inventory', to: '/inventory', icon: Boxes },
  { label: 'Suppliers', to: '/suppliers', icon: Truck },
  { label: 'Purchases', to: '/purchases', icon: ClipboardList },
  { label: 'Transactions', to: '/transactions', icon: ReceiptText },
  { label: 'Expenses', to: '/expenses', icon: Wallet },
  { label: 'Reports', to: '/reports', icon: BarChart3 },
  { label: 'Settings', to: '/settings', icon: Settings },
];

const routeTitles: Record<string, { title: string; subtitle: string }> = {
  '/': { title: 'Dashboard', subtitle: 'Business overview & daily KPIs' },
  '/pos': { title: 'Point of Sale', subtitle: 'Fast retail checkout terminal' },
  '/products': { title: 'Products', subtitle: 'Wines, spirits & drinks catalog' },
  '/inventory': { title: 'Inventory', subtitle: 'Stock levels & audit adjustments' },
  '/suppliers': { title: 'Suppliers', subtitle: 'Distributors & vendor accounts' },
  '/purchases': { title: 'Purchases', subtitle: 'Purchase orders & receiving' },
  '/transactions': { title: 'Transactions', subtitle: 'Completed sales & receipts' },
  '/expenses': { title: 'Expenses', subtitle: 'Operating costs & payouts' },
  '/reports': { title: 'Reports', subtitle: 'Financial & margin analytics' },
  '/settings': { title: 'Settings', subtitle: 'Store, hardware & sync configuration' },
};

export function AppLayout() {
  const location = useLocation();
  const { syncStatus, lastSyncedAt, triggerSync, products } = useAppStore();
  const meta = routeTitles[location.pathname] ?? {
    title: 'CellarPoint POS',
    subtitle: 'Retail Management',
  };

  const lowStockCount = products.filter((p) => p.stock <= p.reorderLevel).length;
  const isPOS = location.pathname === '/pos';

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-app">
      {/* Fixed 210px Sidebar */}
      <aside className="w-[210px] shrink-0 bg-sidebar text-slate-300 flex flex-col border-r border-slate-800">
        {/* Brand */}
        <div className="h-12 px-3.5 flex items-center gap-2.5 border-b border-slate-800/80">
          <div className="w-6 h-6 rounded bg-brand flex items-center justify-center text-white shrink-0">
            <Wine className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0 leading-tight">
            <div className="text-[12px] font-semibold text-white truncate">
              CellarPoint POS
            </div>
            <div className="text-[10px] text-slate-400 truncate">
              Wines &amp; Spirits Retail
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 px-2.5 py-1.5 rounded text-[12px] font-medium transition-colors',
                    isActive
                      ? 'bg-brand text-white'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  )
                }
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{item.label}</span>
                {item.to === '/inventory' && lowStockCount > 0 && (
                  <span className="ml-auto text-[10px] font-numeric bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded leading-none">
                    {lowStockCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom: Sync Status & User Profile */}
        <div className="border-t border-slate-800/80 p-2.5 space-y-2.5">
          <button
            onClick={triggerSync}
            className="w-full flex items-center justify-between px-2 py-1.5 rounded bg-slate-800/60 hover:bg-slate-800 text-[10px] transition-colors"
            title="Click to sync with Supabase cloud"
          >
            <span className="flex items-center gap-1.5">
              {syncStatus === 'synced' && (
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              )}
              {syncStatus === 'syncing' && (
                <RefreshCw className="w-3 h-3 text-blue-400 animate-spin" />
              )}
              {syncStatus === 'offline' && (
                <WifiOff className="w-3 h-3 text-amber-400" />
              )}
              <span className="text-slate-200 font-medium capitalize">
                {syncStatus === 'synced' ? 'SQLite + Cloud' : syncStatus}
              </span>
            </span>
            <span className="text-slate-400 font-numeric">{lastSyncedAt}</span>
          </button>

          <div className="flex items-center gap-2 px-1">
            <div className="w-7 h-7 rounded bg-slate-700 text-slate-100 flex items-center justify-center text-[11px] font-semibold shrink-0">
              ER
            </div>
            <div className="min-w-0 leading-tight">
              <div className="text-[11px] font-medium text-white truncate">
                Elena Rostova
              </div>
              <div className="text-[10px] text-slate-400 truncate">
                Store Manager · Term #1
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Compact Top Bar */}
        <header className="h-12 shrink-0 bg-white border-b border-borderline px-4 flex items-center justify-between gap-4">
          <div className="min-w-0 flex items-baseline gap-2.5">
            <h1 className="text-[18px] font-semibold text-ink tracking-tight leading-none">
              {meta.title}
            </h1>
            <span className="text-[11px] text-muted hidden sm:inline truncate">
              {meta.subtitle}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!isPOS && (
              <div className="relative hidden md:block">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Quick search SKU, receipt..."
                  className="h-7 w-52 rounded border border-borderline bg-slate-50 pl-8 pr-2 text-[11px] text-ink placeholder:text-slate-400 focus:bg-white focus:border-brand focus:outline-none"
                />
              </div>
            )}

            <div className="hidden lg:flex items-center gap-1.5 px-2 py-1 rounded border border-borderline bg-slate-50 text-[10px] font-numeric text-muted">
              <span>MON 28 DEC 2026</span>
            </div>

            <button
              className="relative h-7 w-7 rounded border border-borderline bg-white hover:bg-slate-50 flex items-center justify-center text-muted hover:text-ink"
              title="Notifications"
            >
              <Bell className="w-3.5 h-3.5" />
              {lowStockCount > 0 && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-warning text-white text-[9px] font-numeric flex items-center justify-center">
                  {lowStockCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Route Outlet */}
        <main className={cn('flex-1 min-h-0', isPOS ? 'overflow-hidden' : 'overflow-y-auto p-4')}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
