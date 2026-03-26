import { useState, useCallback, useRef, useEffect } from 'react';
import { toast } from '@/hooks/use-toast';

export interface Trade {
  id: string;
  direction: 'higher' | 'lower';
  amount: number;
  entryPrice: number;
  expirySeconds: number;
  startTime: number;
  endTime: number;
  payout: number;
  status: 'active' | 'won' | 'lost';
  profit?: number;
  userId?: string;
  asset?: string;
}

export interface TradingState {
  balance: number;
  demoBalance: number;
  isDemo: boolean;
  activeTrades: Trade[];
  tradeHistory: Trade[];
  investmentAmount: number;
  expiryTime: number;
  selectedAsset: { symbol: string; name: string; payout: number };
}

const DEFAULT_ASSETS = [
  { symbol: 'BTC/USD', name: 'Bitcoin', payout: 82 },
  { symbol: 'ETH/USD', name: 'Ethereum', payout: 78 },
  { symbol: 'TRX/USD', name: 'Tron', payout: 85 },
  { symbol: 'EUR/USD', name: 'Euro/Dollar', payout: 80 },
  { symbol: 'GOLD', name: 'Gold/USD', payout: 76 },
];

// User-specific forced results (admin feature)
interface ForcedResult {
  userId: string;
  result: 'win' | 'loss';
}

export function useTradingState(externalAssets?: { symbol: string; name: string; payout: number }[]) {
  const assets = externalAssets && externalAssets.length > 0 ? externalAssets : DEFAULT_ASSETS;
  const [balance, setBalance] = useState(10000);
  const [demoBalance, setDemoBalance] = useState(10000);
  const [isDemo, setIsDemo] = useState(true);
  const [activeTrades, setActiveTrades] = useState<Trade[]>([]);
  const [tradeHistory, setTradeHistory] = useState<Trade[]>([]);
  const [investmentAmount, setInvestmentAmount] = useState(100);
  const [expiryTime, setExpiryTime] = useState(5);
  const [selectedAsset, setSelectedAsset] = useState(assets[0]);
  const [resultTrade, setResultTrade] = useState<Trade | null>(null);
  const [forcedResults, setForcedResults] = useState<ForcedResult[]>([]);
  const currentPriceRef = useRef(0);

  const currentBalance = isDemo ? demoBalance : balance;

  const updateCurrentPrice = useCallback((price: number) => {
    currentPriceRef.current = price;
  }, []);

  // Admin: force a specific user's next trade result
  const forceUserResult = useCallback((userId: string, result: 'win' | 'loss') => {
    setForcedResults(prev => [...prev.filter(f => f.userId !== userId), { userId, result }]);
  }, []);

  const clearForcedResult = useCallback((userId: string) => {
    setForcedResults(prev => prev.filter(f => f.userId !== userId));
  }, []);

  const placeTrade = useCallback((direction: 'higher' | 'lower') => {
    const bal = isDemo ? demoBalance : balance;
    if (investmentAmount > bal || investmentAmount <= 0) return;

    const trade: Trade = {
      id: Date.now().toString(),
      direction,
      amount: investmentAmount,
      entryPrice: currentPriceRef.current,
      expirySeconds: expiryTime,
      startTime: Date.now(),
      endTime: Date.now() + expiryTime * 1000,
      payout: selectedAsset.payout,
      status: 'active',
      asset: selectedAsset.symbol,
    };

    if (isDemo) {
      setDemoBalance(prev => prev - investmentAmount);
    } else {
      setBalance(prev => prev - investmentAmount);
    }

    setActiveTrades(prev => [...prev, trade]);
  }, [investmentAmount, expiryTime, isDemo, balance, demoBalance, selectedAsset]);

  // Check trade expiry
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setActiveTrades(prev => {
        const expired = prev.filter(t => now >= t.endTime);
        const active = prev.filter(t => now < t.endTime);

        expired.forEach(trade => {
          const exitPrice = currentPriceRef.current;
          
          // Check for forced results
          const forcedResult = forcedResults.find(f => f.userId === (trade.userId || 'self'));
          let won: boolean;
          
          if (forcedResult) {
            won = forcedResult.result === 'win';
            clearForcedResult(forcedResult.userId);
          } else {
            won = trade.direction === 'higher' 
              ? exitPrice > trade.entryPrice 
              : exitPrice < trade.entryPrice;
          }
          
          const profit = won ? trade.amount * (trade.payout / 100) : 0;
          const completedTrade: Trade = {
            ...trade,
            status: won ? 'won' : 'lost',
            profit: won ? profit : -trade.amount,
          };

          if (won) {
            const totalReturn = trade.amount + profit;
            if (isDemo) {
              setDemoBalance(prev => prev + totalReturn);
            } else {
              setBalance(prev => prev + totalReturn);
            }
          }

          setTradeHistory(prev => [completedTrade, ...prev]);
          setResultTrade(completedTrade);
        });

        return active;
      });
    }, 200);

    return () => clearInterval(interval);
  }, [isDemo, forcedResults, clearForcedResult]);

  const dismissResult = useCallback(() => setResultTrade(null), []);

  return {
    balance: currentBalance,
    realBalance: balance,
    demoBalance,
    isDemo,
    setIsDemo,
    activeTrades,
    tradeHistory,
    investmentAmount,
    setInvestmentAmount,
    expiryTime,
    setExpiryTime,
    selectedAsset,
    setSelectedAsset,
    assets,
    placeTrade,
    updateCurrentPrice,
    resultTrade,
    dismissResult,
    forceUserResult,
    forcedResults,
  };
}
