import { useState, useMemo } from 'react';
import { TrendingUp, TrendingDown, Search, SlidersHorizontal } from 'lucide-react';
import type { AssetWithPrice, AssetCategory } from '@/hooks/useAssetManager';

interface MarketWatchlistProps {
  assets: AssetWithPrice[];
  onSelectAsset: (symbol: string) => void;
  selectedSymbol: string;
}

const CATEGORIES: { id: 'all' | AssetCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'crypto', label: '₿ Crypto' },
  { id: 'forex', label: '💱 Forex' },
  { id: 'stocks', label: '📈 Stocks' },
  { id: 'indices', label: '📊 Indices' },
  { id: 'metals', label: '🥇 Metals' },
  { id: 'energy', label: '⛽ Energy' },
  { id: 'agriculture', label: '🌾 Agri' },
];

type SortKey = 'name' | 'price' | 'change';

function MiniSparkline({ data, positive }: { data: number[]; positive: boolean }) {
  if (data.length < 2) return <div className="w-16 h-6" />;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 64;
  const h = 24;

  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * h;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline
        points={points}
        fill="none"
        stroke={positive ? 'hsl(153, 100%, 50%)' : 'hsl(345, 100%, 60%)'}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const CRYPTO_ICONS: Record<string, string> = {
  'BTC/USD': '₿',
  'ETH/USD': 'Ξ',
  'TRX/USD': '◈',
  'SOL/USD': '◎',
  'DOGE/USD': 'Ð',
  'XRP/USD': '✕',
  'EUR/USD': '€',
  'GOLD': '🥇',
};

export function MarketWatchlist({ assets, onSelectAsset, selectedSymbol }: MarketWatchlistProps) {
  const [category, setCategory] = useState<'all' | AssetCategory>('all');
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortAsc, setSortAsc] = useState(true);

  const filtered = useMemo(() => {
    let list = assets;
    if (category !== 'all') list = list.filter(a => a.category === category);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(a => a.name.toLowerCase().includes(q) || a.symbol.toLowerCase().includes(q));
    }
    list = [...list].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'name') cmp = a.name.localeCompare(b.name);
      else if (sortKey === 'price') cmp = a.livePrice - b.livePrice;
      else cmp = a.change24h - b.change24h;
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [assets, category, search, sortKey, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(true); }
  };

  return (
    <div className="glass-card rounded-xl overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-sm text-foreground">Market Watchlist</h3>
          <div className="relative">
            <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search..."
              className="h-7 w-32 bg-secondary border border-border rounded-md pl-7 pr-2 text-[11px] text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50"
            />
          </div>
        </div>

        {/* Categories */}
        <div className="flex gap-1">
          {CATEGORIES.map(c => (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${
                category === c.id
                  ? 'bg-primary/15 text-primary border border-primary/25'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sort header */}
      <div className="flex items-center px-3 py-1.5 text-[9px] font-semibold text-muted-foreground uppercase tracking-wider border-b border-border/50">
        <button onClick={() => handleSort('name')} className="flex-1 text-left flex items-center gap-1 hover:text-foreground transition-colors">
          Asset {sortKey === 'name' && <SlidersHorizontal size={8} />}
        </button>
        <button onClick={() => handleSort('price')} className="w-24 text-right flex items-center justify-end gap-1 hover:text-foreground transition-colors">
          Price {sortKey === 'price' && <SlidersHorizontal size={8} />}
        </button>
        <div className="w-16 text-center">Chart</div>
        <button onClick={() => handleSort('change')} className="w-16 text-right flex items-center justify-end gap-1 hover:text-foreground transition-colors">
          24h {sortKey === 'change' && <SlidersHorizontal size={8} />}
        </button>
      </div>

      {/* Asset rows */}
      <div className="max-h-[280px] overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">No assets found</div>
        ) : (
          filtered.map(asset => {
            const isPositive = asset.change24h >= 0;
            return (
              <button
                key={asset.id}
                onClick={() => onSelectAsset(asset.symbol)}
                className={`w-full flex items-center px-3 py-2.5 hover:bg-secondary/50 transition-all ${
                  asset.symbol === selectedSymbol ? 'bg-primary/5 border-l-2 border-primary' : 'border-l-2 border-transparent'
                }`}
              >
                {/* Logo + Name */}
                <div className="flex-1 flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-sm font-bold text-foreground shrink-0">
                    {CRYPTO_ICONS[asset.symbol] || asset.symbol.slice(0, 2)}
                  </div>
                  <div className="min-w-0 text-left">
                    <div className="text-xs font-bold text-foreground truncate">{asset.symbol}</div>
                    <div className="text-[10px] text-muted-foreground truncate">{asset.name}</div>
                  </div>
                </div>

                {/* Price */}
                <div className="w-24 text-right">
                  <span className="text-xs font-mono font-bold text-foreground">
                    ${asset.livePrice > 0 ? asset.livePrice.toLocaleString('en-US', {
                      minimumFractionDigits: asset.livePrice < 1 ? 4 : 2,
                      maximumFractionDigits: asset.livePrice < 1 ? 6 : 2,
                    }) : '—'}
                  </span>
                </div>

                {/* Sparkline */}
                <div className="w-16 flex items-center justify-center">
                  <MiniSparkline data={asset.sparkline} positive={isPositive} />
                </div>

                {/* 24h Change */}
                <div className="w-16 text-right">
                  <span className={`inline-flex items-center gap-0.5 text-[10px] font-bold font-mono ${
                    isPositive ? 'text-trading-green' : 'text-trading-red'
                  }`}>
                    {isPositive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                    {Math.abs(asset.change24h).toFixed(2)}%
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
