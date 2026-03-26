import { Clock, CheckCircle, XCircle } from 'lucide-react';
import type { Trade } from '@/hooks/useTradingState';

interface HistoryPageProps {
  tradeHistory: Trade[];
}

export default function HistoryPage({ tradeHistory }: HistoryPageProps) {
  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Clock size={24} className="text-accent" />
          <h1 className="text-xl font-extrabold text-foreground">Trade History</h1>
        </div>

        {tradeHistory.length === 0 ? (
          <div className="text-center py-16">
            <Clock size={48} className="mx-auto text-muted-foreground/30 mb-4" />
            <p className="text-muted-foreground font-medium">No trades yet</p>
            <p className="text-sm text-muted-foreground/60 mt-1">Your completed trades will appear here</p>
          </div>
        ) : (
          <div className="space-y-2">
            {tradeHistory.map(trade => (
              <div
                key={trade.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border hover:bg-secondary/30 transition-all"
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  trade.status === 'won' ? 'bg-trading-green/10' : 'bg-trading-red/10'
                }`}>
                  {trade.status === 'won' ? (
                    <CheckCircle size={20} className="text-trading-green" />
                  ) : (
                    <XCircle size={20} className="text-trading-red" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-foreground">
                      {trade.direction === 'higher' ? '▲ Higher' : '▼ Lower'}
                    </span>
                    <span className="text-[10px] text-muted-foreground font-mono">
                      ${trade.entryPrice.toFixed(2)}
                    </span>
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    ${trade.amount} • {trade.expirySeconds / 60}min
                  </div>
                </div>

                <div className="text-right">
                  <div className={`font-mono font-bold text-sm ${
                    trade.status === 'won' ? 'text-trading-green' : 'text-trading-red'
                  }`}>
                    {trade.status === 'won' ? '+' : ''}${(trade.profit || 0).toFixed(2)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
