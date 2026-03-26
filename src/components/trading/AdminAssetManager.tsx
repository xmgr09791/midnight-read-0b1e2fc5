import { useState } from 'react';
import { Plus, Trash2, Eye, EyeOff, Edit, CheckCircle, XCircle } from 'lucide-react';
import type { ManagedAsset, AssetCategory } from '@/hooks/useAssetManager';

interface AdminAssetManagerProps {
  assets: ManagedAsset[];
  onAdd: (asset: Omit<ManagedAsset, 'id'>) => void;
  onUpdate: (id: string, updates: Partial<ManagedAsset>) => void;
  onRemove: (id: string) => void;
  onToggleActive: (id: string) => void;
}

const BINANCE_SYMBOLS = [
  'BTCUSDT', 'ETHUSDT', 'TRXUSDT', 'SOLUSDT', 'DOGEUSDT', 'XRPUSDT',
  'BNBUSDT', 'ADAUSDT', 'DOTUSDT', 'AVAXUSDT', 'MATICUSDT', 'LINKUSDT',
  'EURUSDT', 'XAUUSDT',
];

const CATEGORIES: { id: AssetCategory; label: string }[] = [
  { id: 'crypto', label: 'Crypto' },
  { id: 'forex', label: 'Forex' },
  { id: 'stocks', label: 'Stocks' },
  { id: 'indices', label: 'Indices' },
  { id: 'metals', label: 'Metals' },
  { id: 'energy', label: 'Energy' },
  { id: 'agriculture', label: 'Agriculture' },
  { id: 'commodities', label: 'Commodities' },
];

export function AdminAssetManager({ assets, onAdd, onUpdate, onRemove, onToggleActive }: AdminAssetManagerProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPayout, setEditPayout] = useState('');

  // New asset form
  const [newSymbol, setNewSymbol] = useState('');
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<AssetCategory>('crypto');
  const [newPayout, setNewPayout] = useState('80');
  const [newBinanceSymbol, setNewBinanceSymbol] = useState('');
  const [newManualPrice, setNewManualPrice] = useState('');

  const handleAdd = () => {
    if (!newSymbol || !newName) return;
    onAdd({
      symbol: newSymbol.toUpperCase(),
      name: newName,
      category: newCategory,
      payout: parseInt(newPayout) || 80,
      isActive: true,
      binanceSymbol: newBinanceSymbol || null,
      manualPrice: newManualPrice ? parseFloat(newManualPrice) : null,
    });
    setNewSymbol(''); setNewName(''); setNewPayout('80'); setNewBinanceSymbol(''); setNewManualPrice('');
    setShowAdd(false);
  };

  const handleSavePayout = (id: string) => {
    onUpdate(id, { payout: parseInt(editPayout) || 80 });
    setEditingId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-foreground">Manage Assets ({assets.length})</h3>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary/15 text-primary text-xs font-bold hover:bg-primary/25 transition-all"
        >
          <Plus size={14} /> Add Asset
        </button>
      </div>

      {/* Add form */}
      {showAdd && (
        <div className="glass-card rounded-xl p-4 space-y-3 neon-border-green">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">Symbol *</label>
              <input
                value={newSymbol}
                onChange={e => setNewSymbol(e.target.value)}
                placeholder="e.g. BNB/USD"
                className="w-full h-9 bg-secondary border border-border rounded-lg px-3 text-xs text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </div>
            <div>
              <label className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">Name *</label>
              <input
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="e.g. Binance Coin"
                className="w-full h-9 bg-secondary border border-border rounded-lg px-3 text-xs text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </div>
            <div>
              <label className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">Category</label>
              <select
                value={newCategory}
                onChange={e => setNewCategory(e.target.value as AssetCategory)}
                className="w-full h-9 bg-secondary border border-border rounded-lg px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
              >
                {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">Payout %</label>
              <input
                type="number"
                value={newPayout}
                onChange={e => setNewPayout(e.target.value)}
                className="w-full h-9 bg-secondary border border-border rounded-lg px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </div>
            <div>
              <label className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">Binance Symbol</label>
              <select
                value={newBinanceSymbol}
                onChange={e => setNewBinanceSymbol(e.target.value)}
                className="w-full h-9 bg-secondary border border-border rounded-lg px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
              >
                <option value="">Manual Price</option>
                {BINANCE_SYMBOLS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            {!newBinanceSymbol && (
              <div>
                <label className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">Manual Price ($)</label>
                <input
                  type="number"
                  value={newManualPrice}
                  onChange={e => setNewManualPrice(e.target.value)}
                  placeholder="0.00"
                  className="w-full h-9 bg-secondary border border-border rounded-lg px-3 text-xs text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50"
                />
              </div>
            )}
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setShowAdd(false)} className="px-3 py-2 rounded-lg bg-secondary text-muted-foreground text-xs font-bold hover:text-foreground transition-all">
              Cancel
            </button>
            <button onClick={handleAdd} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 transition-all">
              Add Asset
            </button>
          </div>
        </div>
      )}

      {/* Asset list */}
      <div className="space-y-2">
        {assets.map(asset => (
          <div key={asset.id} className={`glass-card rounded-xl p-3 flex items-center gap-3 transition-all ${!asset.isActive ? 'opacity-50' : ''}`}>
            <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-xs font-bold text-foreground shrink-0">
              {asset.symbol.slice(0, 2)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-foreground">{asset.symbol}</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">{asset.category}</span>
                {asset.binanceSymbol ? (
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-trading-green/10 text-trading-green">LIVE</span>
                ) : (
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-trading-gold/10 text-trading-gold">MANUAL</span>
                )}
              </div>
              <span className="text-[10px] text-muted-foreground">{asset.name}</span>
            </div>

            {/* Payout edit */}
            <div className="flex items-center gap-1.5">
              {editingId === asset.id ? (
                <>
                  <input
                    type="number"
                    value={editPayout}
                    onChange={e => setEditPayout(e.target.value)}
                    className="w-16 h-7 bg-secondary border border-border rounded px-2 text-xs font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
                    autoFocus
                  />
                  <span className="text-[10px] text-muted-foreground">%</span>
                  <button onClick={() => handleSavePayout(asset.id)} className="text-trading-green"><CheckCircle size={14} /></button>
                  <button onClick={() => setEditingId(null)} className="text-trading-red"><XCircle size={14} /></button>
                </>
              ) : (
                <>
                  <span className="text-xs font-mono font-bold text-trading-green">{asset.payout}%</span>
                  <button
                    onClick={() => { setEditingId(asset.id); setEditPayout(asset.payout.toString()); }}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Edit size={12} />
                  </button>
                </>
              )}
            </div>

            {/* Toggle & Delete */}
            <button
              onClick={() => onToggleActive(asset.id)}
              className={`p-1.5 rounded-lg transition-all ${asset.isActive ? 'text-trading-green hover:bg-trading-green/10' : 'text-muted-foreground hover:bg-secondary'}`}
            >
              {asset.isActive ? <Eye size={14} /> : <EyeOff size={14} />}
            </button>
            <button
              onClick={() => onRemove(asset.id)}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-trading-red hover:bg-trading-red/10 transition-all"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
