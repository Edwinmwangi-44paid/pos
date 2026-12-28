import React, { useState } from 'react';
import { RefreshCw, CheckCircle2 } from 'lucide-react';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';

export function Settings() {
  const { syncStatus, lastSyncedAt, triggerSync } = useAppStore();
  const [storeName, setStoreName] = useState('Remuwa Wines & Spirits');
  const [taxRate, setTaxRate] = useState('8.0');
  const [currency, setCurrency] = useState('KES');
  const [saved, setSaved] = useState(false);
  const [ageRestriction, setAgeRestriction] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl space-y-3">
      <Card>
        <CardHeader>
          <CardTitle>Store Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-3">
            <div>
              <Label>Business Name</Label>
              <Input value={storeName} onChange={(e) => setStoreName(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Default Tax Rate (%)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value)}
                />
              </div>
              <div>
                <Label>Currency</Label>
                <Input value={currency} onChange={(e) => setCurrency(e.target.value)} />
              </div>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <Button type="submit" size="sm">
                Save Changes
              </Button>
              {saved && (
                <span className="flex items-center gap-1 text-[11px] text-success">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Saved locally
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Database &amp; Cloud Sync</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5 text-[11.5px]">
          <div className="flex items-center justify-between py-1.5 border-b border-borderline">
            <span className="text-muted">Local Engine (Electron)</span>
            <span className="font-numeric font-medium">SQLite (Mock Mode)</span>
          </div>
          <div className="flex items-center justify-between py-1.5 border-b border-borderline">
            <span className="text-muted">Cloud Sync (Supabase)</span>
            <span className="font-numeric font-medium capitalize">
              {syncStatus} · {lastSyncedAt}
            </span>
          </div>
          <div className="pt-1">
            <Button variant="secondary" size="sm" onClick={triggerSync}>
              <RefreshCw
                className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`}
              />
              Sync Now
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
