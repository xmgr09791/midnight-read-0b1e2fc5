import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import type { Trade } from '@/hooks/useTradingState';
import { playWinSound, playLossSound } from '@/lib/sounds';

interface ResultModalProps {
  trade: Trade;
  onDismiss: () => void;
}

export function ResultModal({ trade, onDismiss }: ResultModalProps) {
  const isWin = trade.status === 'won';
  const profit = trade.profit || 0;

  useEffect(() => {
    if (isWin) {
      playWinSound();
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#00ff88', '#00ffcc', '#ffffff', '#88ffbb'],
      });
    } else {
      playLossSound();
    }
    const timer = setTimeout(onDismiss, 3500);
    return () => clearTimeout(timer);
  }, [isWin, onDismiss]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onDismiss}>
      <div className="absolute inset-0 bg-background/70 backdrop-blur-md" />
      <div className="relative glass-card rounded-2xl p-8 text-center animate-scale-in max-w-sm mx-4 shadow-2xl">
        {isWin ? (
          <>
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-extrabold text-trading-green neon-text-green mb-3">
              You Won!
            </h2>
            <p className="text-4xl font-mono font-extrabold text-trading-green neon-text-green">
              +${Math.abs(profit).toFixed(2)}
            </p>
            <p className="text-sm text-muted-foreground mt-3">
              {trade.direction === 'higher' ? '▲ Higher' : '▼ Lower'} • ${trade.amount} trade
            </p>
          </>
        ) : (
          <>
            <div className="text-6xl mb-4">📉</div>
            <h2 className="text-2xl font-extrabold text-trading-red neon-text-red mb-3">
              Trade Lost
            </h2>
            <p className="text-4xl font-mono font-extrabold text-muted-foreground">
              Result: $0
            </p>
            <p className="text-sm text-muted-foreground mt-3">
              {trade.direction === 'higher' ? '▲ Higher' : '▼ Lower'} • ${trade.amount} invested
            </p>
          </>
        )}
      </div>
    </div>
  );
}
