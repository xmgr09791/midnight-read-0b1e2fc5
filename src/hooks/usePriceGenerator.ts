import { useState, useEffect, useRef, useCallback } from 'react';

export interface PricePoint {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface UsePriceGeneratorReturn {
  currentPrice: number;
  priceHistory: PricePoint[];
  direction: 'up' | 'down' | 'neutral';
  forceDirection: (dir: 'up' | 'down' | null) => void;
  forcedDirection: 'up' | 'down' | null;
  marketMode: 'auto' | 'manual';
  setMarketMode: (mode: 'auto' | 'manual') => void;
  isLive: boolean;
}

// Map symbols to Binance symbols
const BINANCE_SYMBOL_MAP: Record<string, string> = {
  'BTC/USD': 'BTCUSDT', 'ETH/USD': 'ETHUSDT', 'BNB/USD': 'BNBUSDT',
  'SOL/USD': 'SOLUSDT', 'XRP/USD': 'XRPUSDT', 'DOGE/USD': 'DOGEUSDT',
  'ADA/USD': 'ADAUSDT', 'AVAX/USD': 'AVAXUSDT', 'DOT/USD': 'DOTUSDT',
  'MATIC/USD': 'MATICUSDT', 'LINK/USD': 'LINKUSDT', 'TRX/USD': 'TRXUSDT',
  'SHIB/USD': 'SHIBUSDT', 'LTC/USD': 'LTCUSDT', 'UNI/USD': 'UNIUSDT',
  'ATOM/USD': 'ATOMUSDT', 'APT/USD': 'APTUSDT', 'ARB/USD': 'ARBUSDT',
  'OP/USD': 'OPUSDT', 'FIL/USD': 'FILUSDT', 'NEAR/USD': 'NEARUSDT',
  'INJ/USD': 'INJUSDT', 'SUI/USD': 'SUIUSDT', 'PEPE/USD': 'PEPEUSDT',
  'WIF/USD': 'WIFUSDT', 'RENDER/USD': 'RENDERUSDT', 'FET/USD': 'FETUSDT',
  'AAVE/USD': 'AAVEUSDT', 'ETC/USD': 'ETCUSDT', 'ALGO/USD': 'ALGOUSDT',
  'GOLD': 'XAUUSDT',
};

// Forex pair mapping for free API
const FOREX_PAIR_MAP: Record<string, { from: string; to: string; invert: boolean }> = {
  'EUR/USD': { from: 'USD', to: 'EUR', invert: true },
  'GBP/USD': { from: 'USD', to: 'GBP', invert: true },
  'AUD/USD': { from: 'USD', to: 'AUD', invert: true },
  'NZD/USD': { from: 'USD', to: 'NZD', invert: true },
  'USD/JPY': { from: 'USD', to: 'JPY', invert: false },
  'USD/CHF': { from: 'USD', to: 'CHF', invert: false },
  'USD/CAD': { from: 'USD', to: 'CAD', invert: false },
  'USD/INR': { from: 'USD', to: 'INR', invert: false },
  'USD/SGD': { from: 'USD', to: 'SGD', invert: false },
  'USD/HKD': { from: 'USD', to: 'HKD', invert: false },
  'USD/TRY': { from: 'USD', to: 'TRY', invert: false },
  'USD/ZAR': { from: 'USD', to: 'ZAR', invert: false },
};

const FALLBACK_PRICES: Record<string, number> = {
  'BTC/USD': 67450, 'ETH/USD': 3450, 'BNB/USD': 600, 'SOL/USD': 145,
  'XRP/USD': 0.55, 'DOGE/USD': 0.12, 'ADA/USD': 0.45, 'TRX/USD': 0.125,
  'GOLD': 2345, 'EUR/USD': 1.0842, 'GBP/USD': 1.265, 'USD/JPY': 154.5,
  'USD/CHF': 0.882, 'AUD/USD': 0.654, 'USD/CAD': 1.368, 'NZD/USD': 0.598,
  'EUR/GBP': 0.859, 'EUR/JPY': 168.2, 'GBP/JPY': 195.4, 'USD/INR': 83.5,
  'AAPL': 195.5, 'MSFT': 420.8, 'GOOGL': 175.3, 'AMZN': 185.6,
  'NVDA': 880.5, 'META': 505.2, 'TSLA': 245.8, 'NFLX': 628.4,
  'RELIANCE': 2950, 'TCS': 3850, 'INFY': 1620, 'NIFTY50': 22450,
  'SENSEX': 73900, 'SPX500': 5250, 'NASDAQ': 18650, 'CRUDE': 78.5,
  'SILVER': 28.5, 'WHEAT': 580, 'COFFEE': 228.5,
};

async function fetchBinancePrice(symbol: string): Promise<number | null> {
  const binanceSymbol = BINANCE_SYMBOL_MAP[symbol];
  if (!binanceSymbol) return null;
  try {
    const res = await fetch(`https://api.binance.com/api/v3/ticker/price?symbol=${binanceSymbol}`);
    if (!res.ok) return null;
    const data = await res.json();
    return parseFloat(data.price);
  } catch {
    return null;
  }
}

// Cache forex rates
let cachedForexRates: Record<string, number> = {};
let lastForexFetch = 0;

async function fetchForexRate(symbol: string): Promise<number | null> {
  const pair = FOREX_PAIR_MAP[symbol];
  if (!pair) return null;

  // Refresh forex rates every 60 seconds
  if (Date.now() - lastForexFetch > 60000 || Object.keys(cachedForexRates).length === 0) {
    try {
      const res = await fetch('https://open.er-api.com/v6/latest/USD');
      if (res.ok) {
        const data = await res.json();
        cachedForexRates = data.rates || {};
        lastForexFetch = Date.now();
      }
    } catch {}
  }

  const rate = cachedForexRates[pair.to];
  if (!rate) return null;
  return pair.invert ? 1 / rate : rate;
}

export function usePriceGenerator(symbol: string = 'BTC/USD'): UsePriceGeneratorReturn {
  const fallbackPrice = FALLBACK_PRICES[symbol] || 67450;
  const [currentPrice, setCurrentPrice] = useState(fallbackPrice);
  const [priceHistory, setPriceHistory] = useState<PricePoint[]>([]);
  const [direction, setDirection] = useState<'up' | 'down' | 'neutral'>('neutral');
  const [forcedDirection, setForcedDirection] = useState<'up' | 'down' | null>(null);
  const [marketMode, setMarketMode] = useState<'auto' | 'manual'>('auto');
  const [isLive, setIsLive] = useState(false);

  const priceRef = useRef(fallbackPrice);
  const forcedRef = useRef<'up' | 'down' | null>(null);
  const marketModeRef = useRef<'auto' | 'manual'>('auto');
  const trendRef = useRef(0);
  const livePriceRef = useRef<number | null>(null);
  const candleRef = useRef({ open: fallbackPrice, high: fallbackPrice, low: fallbackPrice, close: fallbackPrice, startTime: Date.now() });

  const isCrypto = !!BINANCE_SYMBOL_MAP[symbol];
  const isForex = !!FOREX_PAIR_MAP[symbol];

  const forceDirection = useCallback((dir: 'up' | 'down' | null) => {
    setForcedDirection(dir);
    forcedRef.current = dir;
  }, []);

  const handleSetMarketMode = useCallback((mode: 'auto' | 'manual') => {
    setMarketMode(mode);
    marketModeRef.current = mode;
    if (mode === 'auto') {
      forcedRef.current = null;
      setForcedDirection(null);
    }
  }, []);

  // Fetch real price every 3s (crypto) or 30s (forex)
  useEffect(() => {
    let active = true;
    const fetchInterval = isCrypto ? 3000 : isForex ? 30000 : 5000;

    const fetchPrice = async () => {
      let price: number | null = null;

      if (isCrypto) {
        price = await fetchBinancePrice(symbol);
      } else if (isForex) {
        price = await fetchForexRate(symbol);
      }

      if (price && active) {
        livePriceRef.current = price;
        setIsLive(true);
      }
    };

    fetchPrice();
    const interval = setInterval(fetchPrice, fetchInterval);
    return () => { active = false; clearInterval(interval); };
  }, [symbol, isCrypto, isForex]);

  useEffect(() => {
    const initPrice = livePriceRef.current || fallbackPrice;
    const now = Date.now();
    const initialHistory: PricePoint[] = [];
    let p = initPrice;

    // Volatility depends on asset type
    const baseVol = isCrypto ? 0.001 : isForex ? 0.00008 : 0.0003;

    for (let i = 60; i > 0; i--) {
      const volatility = p * baseVol;
      const change = (Math.random() - 0.5) * volatility;
      const open = p;
      p += change;
      const high = Math.max(open, p) + Math.random() * volatility * 0.5;
      const low = Math.min(open, p) - Math.random() * volatility * 0.5;
      initialHistory.push({
        time: Math.floor((now - i * 5000) / 1000),
        open, high, low, close: p,
      });
    }

    setPriceHistory(initialHistory);
    priceRef.current = p;
    setCurrentPrice(p);
    candleRef.current = { open: p, high: p, low: p, close: p, startTime: now };

    const tickInterval = isCrypto ? 200 : isForex ? 500 : 300;

    const interval = setInterval(() => {
      const price = priceRef.current;
      const livePrice = livePriceRef.current;
      const mode = marketModeRef.current;
      const volatility = price * (isCrypto ? 0.0003 : isForex ? 0.00002 : 0.00015);

      if (Math.random() < 0.05) {
        trendRef.current = (Math.random() - 0.5) * 2;
      }

      let change: number;

      if (mode === 'manual' && forcedRef.current) {
        change = forcedRef.current === 'up'
          ? Math.abs((Math.random() * volatility) + volatility * 0.5)
          : -Math.abs((Math.random() * volatility) + volatility * 0.5);
      } else if (mode === 'auto' && livePrice) {
        const drift = (livePrice - price) * (isCrypto ? 0.02 : 0.01);
        const noise = (Math.random() - 0.5) * volatility * 0.5;
        change = drift + noise;
      } else {
        change = (Math.random() - 0.5) * volatility + trendRef.current * volatility * 0.3;
      }

      const newPrice = price + change;
      priceRef.current = newPrice;
      setCurrentPrice(newPrice);
      setDirection(change > 0 ? 'up' : change < 0 ? 'down' : 'neutral');

      const candle = candleRef.current;
      candle.close = newPrice;
      candle.high = Math.max(candle.high, newPrice);
      candle.low = Math.min(candle.low, newPrice);

      if (Date.now() - candle.startTime >= 5000) {
        const finalCandle: PricePoint = {
          time: Math.floor(Date.now() / 1000),
          open: candle.open, high: candle.high, low: candle.low, close: candle.close,
        };
        setPriceHistory(prev => [...prev.slice(-200), finalCandle]);
        candleRef.current = { open: newPrice, high: newPrice, low: newPrice, close: newPrice, startTime: Date.now() };
      }
    }, tickInterval);

    return () => clearInterval(interval);
  }, [fallbackPrice, isCrypto, isForex]);

  return { currentPrice, priceHistory, direction, forceDirection, forcedDirection, marketMode, setMarketMode: handleSetMarketMode, isLive };
}

// Hook to fetch all crypto rates for conversion
export function useCryptoRates() {
  const [rates, setRates] = useState<Record<string, number>>({
    USDT: 1, TRX: 0.125, BTC: 67450, ETH: 3450,
  });
  const [inrRate, setInrRate] = useState(83.5);

  useEffect(() => {
    const fetchRates = async () => {
      try {
        const symbols = ['TRXUSDT', 'BTCUSDT', 'ETHUSDT'];
        const responses = await Promise.all(
          symbols.map(s => fetch(`https://api.binance.com/api/v3/ticker/price?symbol=${s}`).then(r => r.json()))
        );
        setRates({
          USDT: 1,
          TRX: parseFloat(responses[0].price),
          BTC: parseFloat(responses[1].price),
          ETH: parseFloat(responses[2].price),
        });
      } catch {}
    };

    fetchRates();
    const interval = setInterval(fetchRates, 10000);
    return () => clearInterval(interval);
  }, []);

  return { rates, inrRate };
}
