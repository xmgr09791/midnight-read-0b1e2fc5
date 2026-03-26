import { useState, useEffect, useCallback, useRef } from 'react';

export type AssetCategory = 'crypto' | 'stocks' | 'commodities';

export interface ManagedAsset {
  id: string;
  symbol: string;
  name: string;
  category: AssetCategory;
  payout: number;
  isActive: boolean;
  binanceSymbol: string | null; // null = manual price
  manualPrice: number | null;
  logo?: string;
}

export interface AssetWithPrice extends ManagedAsset {
  livePrice: number;
  change24h: number;
  sparkline: number[];
}

const DEFAULT_ASSETS: ManagedAsset[] = [
  { id: '1', symbol: 'BTC/USD', name: 'Bitcoin', category: 'crypto', payout: 82, isActive: true, binanceSymbol: 'BTCUSDT', manualPrice: null },
  { id: '2', symbol: 'ETH/USD', name: 'Ethereum', category: 'crypto', payout: 78, isActive: true, binanceSymbol: 'ETHUSDT', manualPrice: null },
  { id: '3', symbol: 'TRX/USD', name: 'Tron', category: 'crypto', payout: 85, isActive: true, binanceSymbol: 'TRXUSDT', manualPrice: null },
  { id: '4', symbol: 'EUR/USD', name: 'Euro/Dollar', category: 'stocks', payout: 80, isActive: true, binanceSymbol: 'EURUSDT', manualPrice: null },
  { id: '5', symbol: 'GOLD', name: 'Gold/USD', category: 'commodities', payout: 76, isActive: true, binanceSymbol: 'XAUUSDT', manualPrice: null },
  { id: '6', symbol: 'SOL/USD', name: 'Solana', category: 'crypto', payout: 80, isActive: true, binanceSymbol: 'SOLUSDT', manualPrice: null },
  { id: '7', symbol: 'DOGE/USD', name: 'Dogecoin', category: 'crypto', payout: 84, isActive: true, binanceSymbol: 'DOGEUSDT', manualPrice: null },
  { id: '8', symbol: 'XRP/USD', name: 'Ripple', category: 'crypto', payout: 81, isActive: true, binanceSymbol: 'XRPUSDT', manualPrice: null },
];

async function fetchBinancePrices(symbols: string[]): Promise<Record<string, number>> {
  const result: Record<string, number> = {};
  try {
    const res = await fetch('https://api.binance.com/api/v3/ticker/price');
    if (!res.ok) return result;
    const data: { symbol: string; price: string }[] = await res.json();
    const priceMap = new Map(data.map(d => [d.symbol, parseFloat(d.price)]));
    symbols.forEach(s => {
      const p = priceMap.get(s);
      if (p) result[s] = p;
    });
  } catch {}
  return result;
}

async function fetch24hChanges(symbols: string[]): Promise<Record<string, number>> {
  const result: Record<string, number> = {};
  try {
    const res = await fetch('https://api.binance.com/api/v3/ticker/24hr');
    if (!res.ok) return result;
    const data: { symbol: string; priceChangePercent: string }[] = await res.json();
    const changeMap = new Map(data.map(d => [d.symbol, parseFloat(d.priceChangePercent)]));
    symbols.forEach(s => {
      const c = changeMap.get(s);
      if (c !== undefined) result[s] = c;
    });
  } catch {}
  return result;
}

export function useAssetManager() {
  const [assets, setAssets] = useState<ManagedAsset[]>(DEFAULT_ASSETS);
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [changes, setChanges] = useState<Record<string, number>>({});
  const [sparklines, setSparklines] = useState<Record<string, number[]>>({});
  const sparklineRef = useRef<Record<string, number[]>>({});

  // Fetch prices every 5 seconds
  useEffect(() => {
    const binanceSymbols = assets.filter(a => a.binanceSymbol).map(a => a.binanceSymbol!);
    
    const fetchAll = async () => {
      const [priceData, changeData] = await Promise.all([
        fetchBinancePrices(binanceSymbols),
        fetch24hChanges(binanceSymbols),
      ]);
      setPrices(priceData);
      setChanges(changeData);

      // Update sparklines
      const newSparklines = { ...sparklineRef.current };
      Object.entries(priceData).forEach(([sym, price]) => {
        if (!newSparklines[sym]) newSparklines[sym] = [];
        newSparklines[sym] = [...newSparklines[sym].slice(-19), price];
      });
      sparklineRef.current = newSparklines;
      setSparklines({ ...newSparklines });
    };

    fetchAll();
    const interval = setInterval(fetchAll, 5000);
    return () => clearInterval(interval);
  }, [assets]);

  const activeAssets: AssetWithPrice[] = assets
    .filter(a => a.isActive)
    .map(a => ({
      ...a,
      livePrice: a.binanceSymbol ? (prices[a.binanceSymbol] || 0) : (a.manualPrice || 0),
      change24h: a.binanceSymbol ? (changes[a.binanceSymbol] || 0) : 0,
      sparkline: a.binanceSymbol ? (sparklines[a.binanceSymbol] || []) : [],
    }));

  const allAssetsWithPrice: AssetWithPrice[] = assets.map(a => ({
    ...a,
    livePrice: a.binanceSymbol ? (prices[a.binanceSymbol] || 0) : (a.manualPrice || 0),
    change24h: a.binanceSymbol ? (changes[a.binanceSymbol] || 0) : 0,
    sparkline: a.binanceSymbol ? (sparklines[a.binanceSymbol] || []) : [],
  }));

  const addAsset = useCallback((asset: Omit<ManagedAsset, 'id'>) => {
    setAssets(prev => [...prev, { ...asset, id: Date.now().toString() }]);
  }, []);

  const updateAsset = useCallback((id: string, updates: Partial<ManagedAsset>) => {
    setAssets(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
  }, []);

  const removeAsset = useCallback((id: string) => {
    setAssets(prev => prev.filter(a => a.id !== id));
  }, []);

  const toggleActive = useCallback((id: string) => {
    setAssets(prev => prev.map(a => a.id === id ? { ...a, isActive: !a.isActive } : a));
  }, []);

  // Convert to trading state format
  const tradingAssets = activeAssets.map(a => ({
    symbol: a.symbol,
    name: a.name,
    payout: a.payout,
  }));

  return {
    assets,
    activeAssets,
    allAssetsWithPrice,
    tradingAssets,
    addAsset,
    updateAsset,
    removeAsset,
    toggleActive,
  };
}
