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

// Map our symbols to Binance symbols
const BINANCE_SYMBOL_MAP: Record<string, string> = {
  'BTC/USD': 'BTCUSDT',
  'ETH/USD': 'ETHUSDT',
  'TRX/USD': 'TRXUSDT',
  'GOLD': 'XAUUSDT',
  'EUR/USD': 'EURUSDT',
};

const FALLBACK_PRICES: Record<string, number> = {
  'BTC/USD': 67450,
  'ETH/USD': 3450,
  'TRX/USD': 0.125,
  'GOLD': 2345,
  'EUR/USD': 1.0842,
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

  // Fetch real price from Binance every 3 seconds
  useEffect(() => {
    let active = true;
    
    const fetchPrice = async () => {
      const price = await fetchBinancePrice(symbol);
      if (price && active) {
        livePriceRef.current = price;
        setIsLive(true);
      }
    };
    
    fetchPrice();
    const interval = setInterval(fetchPrice, 3000);
    
    return () => { active = false; clearInterval(interval); };
  }, [symbol]);

  useEffect(() => {
    // Generate initial history using live price or fallback
    const initPrice = livePriceRef.current || fallbackPrice;
    const now = Date.now();
    const initialHistory: PricePoint[] = [];
    let p = initPrice;
    
    for (let i = 60; i > 0; i--) {
      const volatility = p * 0.001;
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

    const interval = setInterval(() => {
      const price = priceRef.current;
      const livePrice = livePriceRef.current;
      const mode = marketModeRef.current;
      const volatility = price * 0.0003;
      
      // Trend momentum
      if (Math.random() < 0.05) {
        trendRef.current = (Math.random() - 0.5) * 2;
      }

      let change: number;
      
      if (mode === 'manual' && forcedRef.current) {
        // Manual mode with forced direction
        change = forcedRef.current === 'up' 
          ? Math.abs((Math.random() * volatility) + volatility * 0.5)
          : -Math.abs((Math.random() * volatility) + volatility * 0.5);
      } else if (mode === 'auto' && livePrice) {
        // Auto mode: gently pull towards live price with micro-noise
        const drift = (livePrice - price) * 0.02;
        const noise = (Math.random() - 0.5) * volatility * 0.5;
        change = drift + noise;
      } else {
        // Fallback random walk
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
    }, 200);

    return () => clearInterval(interval);
  }, [fallbackPrice]);

  return { currentPrice, priceHistory, direction, forceDirection, forcedDirection, marketMode, setMarketMode: handleSetMarketMode, isLive };
}

// Hook to fetch all crypto rates for conversion
export function useCryptoRates() {
  const [rates, setRates] = useState<Record<string, number>>({
    USDT: 1,
    TRX: 0.125,
    BTC: 67450,
    ETH: 3450,
  });
  const [inrRate, setInrRate] = useState(83.5); // USD to INR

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
