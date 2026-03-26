import { useEffect, useState } from 'react';
import type { Trade } from '@/hooks/useTradingState';

interface ActiveTradesProps {
  trades: Trade[];
  currentPrice: number;
}

export function ActiveTrades({ trades, currentPrice }: ActiveTradesProps) {
  const [, setTick] = useState(0);

  useEffect(() => {
    if (trades.length === 0) return;
    const interval = setInterval(() => setTick(t => t + 1), 200);
    return () => clearInterval(interval);
  }, [trades.length]);

  if (trades.length === 0) return null;

  return (
    <div className="absolute bottom-[180px] md:bottom-4 left-2 md:left-4 z-10 space-y-1.5 md:space-y-2 max-w-[200px] md:max-w-xs">
      {trades.map(trade => {
        const remaining = Math.max(0, Math.ceil((trade.endTime - Date.now()) / 1000));
        const progress = 1 - remaining / trade.expirySeconds;
        const isProfit = trade.direction === 'higher' 
          ? currentPrice > trade.entryPrice 
          : currentPrice < trade.entryPrice;
        const pnl = isProfit 
          ? trade.amount * (trade.payout / 100)
          : -trade.amount;

        return (
          <div
            key={trade.id}
            className="bg-card/90 backdrop-blur-md border border-border rounded-lg p-2 md:p-3 animate-scale-in"
          >
            <div className="flex items-center justify-between gap-2 md:gap-4 mb-1.5 md:mb-2">
              <span className={`text-[11px] md:text-sm font-bold ${trade.direction === 'higher' ? 'text-trading-green' : 'text-trading-red'}`}>
                {trade.direction === 'higher' ? '▲' : '▼'} ${trade.amount}
              </span>
              <span className={`font-mono text-[10px] md:text-xs font-semibold ${isProfit ? 'text-trading-green' : 'text-trading-red'}`}>
                {isProfit ? '+' : ''}${pnl.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center gap-1.5 md:gap-2">
              <div className="flex-1 h-1 md:h-1.5 bg-secondary rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${isProfit ? 'bg-trading-green' : 'bg-trading-red'}`}
                  style={{ width: `${progress * 100}%` }}
                />
              </div>
              <span className="text-[9px] md:text-xs font-mono text-muted-foreground w-6 md:w-8 text-right">{remaining}s</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
