import { useState, useEffect, useCallback, useRef } from 'react';

export type AssetCategory = 'crypto' | 'forex' | 'stocks' | 'indices' | 'commodities' | 'energy' | 'metals' | 'agriculture';

export interface ManagedAsset {
  id: string;
  symbol: string;
  name: string;
  category: AssetCategory;
  payout: number;
  isActive: boolean;
  binanceSymbol: string | null;
  manualPrice: number | null;
  logo?: string;
  // For forex pairs using free API
  forexFrom?: string;
  forexTo?: string;
}

export interface AssetWithPrice extends ManagedAsset {
  livePrice: number;
  change24h: number;
  sparkline: number[];
  isRealPrice?: boolean;
}

let _id = 0;
const a = (
  symbol: string, name: string, category: AssetCategory, payout: number,
  binanceSymbol: string | null, manualPrice: number | null = null, active = true,
  forexFrom?: string, forexTo?: string,
): ManagedAsset => ({
  id: String(++_id), symbol, name, category, payout, isActive: active,
  binanceSymbol, manualPrice, forexFrom, forexTo,
});

const DEFAULT_ASSETS: ManagedAsset[] = [
  // ═══════ CRYPTO (Top 30+) — Real prices from Binance ═══════
  a('BTC/USD', 'Bitcoin', 'crypto', 82, 'BTCUSDT'),
  a('ETH/USD', 'Ethereum', 'crypto', 78, 'ETHUSDT'),
  a('BNB/USD', 'BNB', 'crypto', 80, 'BNBUSDT'),
  a('SOL/USD', 'Solana', 'crypto', 80, 'SOLUSDT'),
  a('XRP/USD', 'Ripple', 'crypto', 81, 'XRPUSDT'),
  a('DOGE/USD', 'Dogecoin', 'crypto', 84, 'DOGEUSDT'),
  a('ADA/USD', 'Cardano', 'crypto', 82, 'ADAUSDT'),
  a('AVAX/USD', 'Avalanche', 'crypto', 80, 'AVAXUSDT'),
  a('DOT/USD', 'Polkadot', 'crypto', 79, 'DOTUSDT'),
  a('MATIC/USD', 'Polygon', 'crypto', 83, 'MATICUSDT'),
  a('LINK/USD', 'Chainlink', 'crypto', 80, 'LINKUSDT'),
  a('TRX/USD', 'Tron', 'crypto', 85, 'TRXUSDT'),
  a('SHIB/USD', 'Shiba Inu', 'crypto', 86, 'SHIBUSDT'),
  a('LTC/USD', 'Litecoin', 'crypto', 79, 'LTCUSDT'),
  a('UNI/USD', 'Uniswap', 'crypto', 81, 'UNIUSDT'),
  a('ATOM/USD', 'Cosmos', 'crypto', 80, 'ATOMUSDT'),
  a('APT/USD', 'Aptos', 'crypto', 82, 'APTUSDT'),
  a('ARB/USD', 'Arbitrum', 'crypto', 83, 'ARBUSDT'),
  a('OP/USD', 'Optimism', 'crypto', 83, 'OPUSDT'),
  a('FIL/USD', 'Filecoin', 'crypto', 80, 'FILUSDT'),
  a('NEAR/USD', 'NEAR Protocol', 'crypto', 81, 'NEARUSDT'),
  a('INJ/USD', 'Injective', 'crypto', 84, 'INJUSDT'),
  a('SUI/USD', 'Sui', 'crypto', 83, 'SUIUSDT'),
  a('PEPE/USD', 'Pepe', 'crypto', 87, 'PEPEUSDT'),
  a('WIF/USD', 'dogwifhat', 'crypto', 86, 'WIFUSDT'),
  a('RENDER/USD', 'Render', 'crypto', 82, 'RENDERUSDT'),
  a('FET/USD', 'Fetch.AI', 'crypto', 83, 'FETUSDT'),
  a('AAVE/USD', 'Aave', 'crypto', 79, 'AAVEUSDT'),
  a('ETC/USD', 'Ethereum Classic', 'crypto', 80, 'ETCUSDT'),
  a('ALGO/USD', 'Algorand', 'crypto', 82, 'ALGOUSDT'),

  // ═══════ FOREX — Real rates from free API ═══════
  a('EUR/USD', 'Euro / Dollar', 'forex', 78, null, 1.0842, true, 'USD', 'EUR'),
  a('GBP/USD', 'Pound / Dollar', 'forex', 77, null, 1.2650, true, 'USD', 'GBP'),
  a('USD/JPY', 'Dollar / Yen', 'forex', 77, null, 154.50, true, 'USD', 'JPY'),
  a('USD/CHF', 'Dollar / Swiss Franc', 'forex', 76, null, 0.8820, true, 'USD', 'CHF'),
  a('AUD/USD', 'Aussie / Dollar', 'forex', 78, null, 0.6540, true, 'USD', 'AUD'),
  a('USD/CAD', 'Dollar / Canadian', 'forex', 77, null, 1.3680, true, 'USD', 'CAD'),
  a('NZD/USD', 'Kiwi / Dollar', 'forex', 79, null, 0.5980, true, 'USD', 'NZD'),
  a('EUR/GBP', 'Euro / Pound', 'forex', 76, null, 0.8590, true, 'EUR', 'GBP'),
  a('EUR/JPY', 'Euro / Yen', 'forex', 77, null, 168.20, true, 'EUR', 'JPY'),
  a('GBP/JPY', 'Pound / Yen', 'forex', 78, null, 195.40, true, 'GBP', 'JPY'),
  a('USD/INR', 'Dollar / Rupee', 'forex', 80, null, 83.50, true, 'USD', 'INR'),
  a('USD/SGD', 'Dollar / Singapore', 'forex', 77, null, 1.3450, true, 'USD', 'SGD'),
  a('USD/HKD', 'Dollar / Hong Kong', 'forex', 75, null, 7.8120, true, 'USD', 'HKD'),
  a('USD/TRY', 'Dollar / Turkish Lira', 'forex', 82, null, 32.50, true, 'USD', 'TRY'),
  a('USD/ZAR', 'Dollar / South African Rand', 'forex', 81, null, 18.65, true, 'USD', 'ZAR'),

  // ═══════ STOCKS (Simulated) ═══════
  a('AAPL', 'Apple Inc', 'stocks', 75, null, 195.50),
  a('MSFT', 'Microsoft', 'stocks', 75, null, 420.80),
  a('GOOGL', 'Alphabet (Google)', 'stocks', 76, null, 175.30),
  a('AMZN', 'Amazon', 'stocks', 76, null, 185.60),
  a('NVDA', 'NVIDIA', 'stocks', 77, null, 880.50),
  a('META', 'Meta Platforms', 'stocks', 76, null, 505.20),
  a('TSLA', 'Tesla', 'stocks', 79, null, 245.80),
  a('NFLX', 'Netflix', 'stocks', 77, null, 628.40),
  a('AMD', 'AMD', 'stocks', 78, null, 168.30),
  a('INTC', 'Intel', 'stocks', 76, null, 31.20),
  a('DIS', 'Walt Disney', 'stocks', 75, null, 112.50),
  a('BA', 'Boeing', 'stocks', 77, null, 178.90),
  a('V', 'Visa', 'stocks', 74, null, 282.40),
  a('JPM', 'JP Morgan', 'stocks', 74, null, 198.60),
  a('WMT', 'Walmart', 'stocks', 73, null, 168.70),
  a('KO', 'Coca-Cola', 'stocks', 72, null, 61.80),
  a('PFE', 'Pfizer', 'stocks', 76, null, 28.40),
  a('COIN', 'Coinbase', 'stocks', 80, null, 225.60),

  // ═══════ INDIAN STOCKS (Simulated) ═══════
  a('RELIANCE', 'Reliance Industries', 'stocks', 78, null, 2950.00),
  a('TCS', 'Tata Consultancy', 'stocks', 76, null, 3850.00),
  a('INFY', 'Infosys', 'stocks', 77, null, 1620.00),
  a('HDFCBANK', 'HDFC Bank', 'stocks', 76, null, 1580.00),
  a('TATAMOTORS', 'Tata Motors', 'stocks', 79, null, 985.00),
  a('WIPRO', 'Wipro', 'stocks', 77, null, 485.00),
  a('ADANIENT', 'Adani Enterprises', 'stocks', 82, null, 3200.00),
  a('BAJFINANCE', 'Bajaj Finance', 'stocks', 78, null, 7250.00),
  a('ITC', 'ITC Limited', 'stocks', 75, null, 435.00),
  a('SBIN', 'State Bank of India', 'stocks', 77, null, 780.00),

  // ═══════ INDICES (Simulated) ═══════
  a('NIFTY50', 'Nifty 50', 'indices', 74, null, 22450.00),
  a('SENSEX', 'BSE Sensex', 'indices', 74, null, 73900.00),
  a('BANKNIFTY', 'Bank Nifty', 'indices', 76, null, 48200.00),
  a('SPX500', 'S&P 500', 'indices', 73, null, 5250.00),
  a('NASDAQ', 'Nasdaq 100', 'indices', 75, null, 18650.00),
  a('DJI', 'Dow Jones', 'indices', 73, null, 39800.00),
  a('FTSE100', 'FTSE 100', 'indices', 74, null, 8250.00),
  a('DAX40', 'DAX 40', 'indices', 74, null, 18350.00),
  a('NIKKEI', 'Nikkei 225', 'indices', 75, null, 39500.00),
  a('HANGSENG', 'Hang Seng', 'indices', 76, null, 17850.00),

  // ═══════ METALS (Simulated) ═══════
  a('GOLD', 'Gold', 'metals', 76, 'XAUUSDT'),
  a('SILVER', 'Silver', 'metals', 78, null, 28.50),
  a('PLATINUM', 'Platinum', 'metals', 77, null, 985.00),
  a('PALLADIUM', 'Palladium', 'metals', 79, null, 1020.00),
  a('COPPER', 'Copper', 'metals', 78, null, 4.35),

  // ═══════ ENERGY (Simulated) ═══════
  a('CRUDE', 'Crude Oil (WTI)', 'energy', 77, null, 78.50),
  a('BRENT', 'Brent Crude', 'energy', 77, null, 82.30),
  a('NATGAS', 'Natural Gas', 'energy', 80, null, 2.15),
  a('GASOLINE', 'Gasoline', 'energy', 79, null, 2.68),
  a('HEATING', 'Heating Oil', 'energy', 78, null, 2.55),

  // ═══════ AGRICULTURE (Simulated) ═══════
  a('WHEAT', 'Wheat', 'agriculture', 79, null, 580.00),
  a('CORN', 'Corn', 'agriculture', 79, null, 445.00),
  a('SOYBEAN', 'Soybean', 'agriculture', 78, null, 1180.00),
  a('COFFEE', 'Coffee', 'agriculture', 80, null, 228.50),
  a('COTTON', 'Cotton', 'agriculture', 79, null, 82.30),
  a('SUGAR', 'Sugar', 'agriculture', 80, null, 22.50),
  a('COCOA', 'Cocoa', 'agriculture', 81, null, 8500.00),
  a('RICE', 'Rice', 'agriculture', 78, null, 15.80),
];

// ── Binance API ──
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

// ── Free Forex API ──
async function fetchForexRates(): Promise<Record<string, number>> {
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD');
    if (!res.ok) return {};
    const data = await res.json();
    return data.rates || {};
  } catch {
    return {};
  }
}

// Convert forex rates to pair prices
function getForexPairPrice(
  symbol: string, forexFrom: string, forexTo: string,
  rates: Record<string, number>
): number | null {
  // rates are all relative to USD
  // For EUR/USD: price = 1/rate_EUR (how many USD per 1 EUR)
  // For USD/JPY: price = rate_JPY (how many JPY per 1 USD)
  // For EUR/GBP: price = rate_GBP / rate_EUR

  if (forexFrom === 'USD' && rates[forexTo]) {
    // Pairs like EUR/USD, GBP/USD → inverted
    // EUR/USD means "1 EUR = X USD" → 1 / rates.EUR
    if (['EUR', 'GBP', 'AUD', 'NZD'].includes(forexTo)) {
      return 1 / rates[forexTo];
    }
    // USD/JPY, USD/CAD, etc. → direct rate
    return rates[forexTo];
  }

  if (forexFrom !== 'USD' && forexTo !== 'USD' && rates[forexFrom] && rates[forexTo]) {
    // Cross pairs like EUR/GBP, EUR/JPY, GBP/JPY
    return rates[forexTo] / rates[forexFrom];
  }

  return null;
}

// ── Realistic simulation for non-API assets ──
const simPrices = new Map<string, number>();
const simTrends = new Map<string, number>();

function simulatePrice(assetId: string, basePrice: number, category: AssetCategory): number {
  if (!simPrices.has(assetId)) {
    // Initialize with slight random offset from base
    simPrices.set(assetId, basePrice * (1 + (Math.random() - 0.5) * 0.002));
    simTrends.set(assetId, 0);
  }

  const current = simPrices.get(assetId)!;
  let trend = simTrends.get(assetId)!;

  // Volatility varies by category
  const volatilityMap: Record<string, number> = {
    stocks: 0.0003,
    indices: 0.0002,
    energy: 0.0005,
    metals: 0.0003,
    agriculture: 0.0004,
    commodities: 0.0004,
    forex: 0.00005,
    crypto: 0.001,
  };
  const vol = volatilityMap[category] || 0.0003;

  // Random trend shifts
  if (Math.random() < 0.03) {
    trend = (Math.random() - 0.5) * 3;
  }
  simTrends.set(assetId, trend);

  // Mean reversion towards base price (gentle pull)
  const drift = (basePrice - current) * 0.0005;
  const noise = (Math.random() - 0.5) * current * vol;
  const trendEffect = trend * current * vol * 0.3;

  const newPrice = current + drift + noise + trendEffect;
  simPrices.set(assetId, newPrice);
  return newPrice;
}

export function useAssetManager() {
  const [assets, setAssets] = useState<ManagedAsset[]>(DEFAULT_ASSETS);
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [changes, setChanges] = useState<Record<string, number>>({});
  const [sparklines, setSparklines] = useState<Record<string, number[]>>({});
  const [forexRates, setForexRates] = useState<Record<string, number>>({});
  const [simTick, setSimTick] = useState(0);
  const sparklineRef = useRef<Record<string, number[]>>({});

  // Fetch Binance crypto prices every 5 seconds
  useEffect(() => {
    const binanceSymbols = assets.filter(a => a.binanceSymbol).map(a => a.binanceSymbol!);

    const fetchAll = async () => {
      const [priceData, changeData] = await Promise.all([
        fetchBinancePrices(binanceSymbols),
        fetch24hChanges(binanceSymbols),
      ]);
      setPrices(priceData);
      setChanges(changeData);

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

  // Fetch forex rates every 60 seconds (free API rate limit)
  useEffect(() => {
    const fetchForex = async () => {
      const rates = await fetchForexRates();
      if (Object.keys(rates).length > 0) {
        setForexRates(rates);
      }
    };
    fetchForex();
    const interval = setInterval(fetchForex, 60000);
    return () => clearInterval(interval);
  }, []);

  // Simulate non-API asset prices every 2 seconds
  useEffect(() => {
    const interval = setInterval(() => setSimTick(t => t + 1), 2000);
    return () => clearInterval(interval);
  }, []);

  // Build asset list with live/simulated prices
  const getAssetPrice = useCallback((asset: ManagedAsset): { price: number; isReal: boolean; change: number } => {
    // 1. Crypto from Binance
    if (asset.binanceSymbol && prices[asset.binanceSymbol]) {
      return {
        price: prices[asset.binanceSymbol],
        isReal: true,
        change: changes[asset.binanceSymbol] || 0,
      };
    }

    // 2. Forex from free API
    if (asset.forexFrom && asset.forexTo && Object.keys(forexRates).length > 0) {
      const forexPrice = getForexPairPrice(asset.symbol, asset.forexFrom, asset.forexTo, forexRates);
      if (forexPrice !== null) {
        // Add micro-noise for live feel
        const noise = forexPrice * (Math.random() - 0.5) * 0.00005;
        const simulated = forexPrice + noise;
        // Update sparklines for forex
        const key = `forex_${asset.symbol}`;
        if (!sparklineRef.current[key]) sparklineRef.current[key] = [];
        sparklineRef.current[key] = [...sparklineRef.current[key].slice(-19), simulated];
        return { price: simulated, isReal: true, change: (Math.random() - 0.5) * 0.3 };
      }
    }

    // 3. Simulated price for stocks/indices/commodities
    if (asset.manualPrice) {
      const simulated = simulatePrice(asset.id, asset.manualPrice, asset.category);
      const key = `sim_${asset.id}`;
      if (!sparklineRef.current[key]) sparklineRef.current[key] = [];
      sparklineRef.current[key] = [...sparklineRef.current[key].slice(-19), simulated];
      const changePercent = ((simulated - asset.manualPrice) / asset.manualPrice) * 100;
      return { price: simulated, isReal: false, change: changePercent };
    }

    return { price: 0, isReal: false, change: 0 };
  }, [prices, changes, forexRates, simTick]);

  const activeAssets: AssetWithPrice[] = assets
    .filter(a => a.isActive)
    .map(a => {
      const { price, isReal, change } = getAssetPrice(a);
      const sparkKey = a.binanceSymbol || (a.forexFrom ? `forex_${a.symbol}` : `sim_${a.id}`);
      return {
        ...a,
        livePrice: price,
        change24h: change,
        sparkline: sparklineRef.current[sparkKey] || [],
        isRealPrice: isReal,
      };
    });

  const allAssetsWithPrice: AssetWithPrice[] = assets.map(a => {
    const { price, isReal, change } = getAssetPrice(a);
    const sparkKey = a.binanceSymbol || (a.forexFrom ? `forex_${a.symbol}` : `sim_${a.id}`);
    return {
      ...a,
      livePrice: price,
      change24h: change,
      sparkline: sparklineRef.current[sparkKey] || [],
      isRealPrice: isReal,
    };
  });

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
