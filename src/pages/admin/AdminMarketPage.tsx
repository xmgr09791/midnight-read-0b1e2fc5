import { Activity, TrendingUp, TrendingDown, Wifi, ToggleLeft, ToggleRight } from 'lucide-react';

interface AdminMarketPageProps {
  forcedDirection: 'up' | 'down' | null;
  onForceDirection: (dir: 'up' | 'down' | null) => void;
  marketMode: 'auto' | 'manual';
  onMarketModeChange: (mode: 'auto' | 'manual') => void;
  isLive: boolean;
}

export default function AdminMarketPage({ forcedDirection, onForceDirection, marketMode, onMarketModeChange, isLive }: AdminMarketPageProps) {
  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
      <div className="max-w-lg mx-auto space-y-4">
        <div className="flex items-center gap-3 mb-6">
          <Activity size={24} className="text-trading-cyan" />
          <h1 className="text-xl font-extrabold text-foreground">Market Control</h1>
          <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-[9px] font-bold ${isLive ? 'bg-trading-green/10 text-trading-green' : 'bg-muted text-muted-foreground'}`}>
            <Wifi size={10} /> {isLive ? 'LIVE' : 'SIM'}
          </div>
        </div>

        <div className="glass-card rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-foreground">Market Mode</h3>
              <p className="text-[10px] text-muted-foreground mt-0.5">Auto = Real prices • Manual = Admin-controlled</p>
            </div>
            <button onClick={() => onMarketModeChange(marketMode === 'auto' ? 'manual' : 'auto')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all ${
                marketMode === 'auto' ? 'bg-trading-green/15 text-trading-green neon-border-green' : 'bg-trading-gold/15 text-trading-gold border border-trading-gold/25'
              }`}>
              {marketMode === 'auto' ? <ToggleLeft size={18} /> : <ToggleRight size={18} />}
              {marketMode === 'auto' ? 'AUTO' : 'MANUAL'}
            </button>
          </div>
          {marketMode === 'auto' && (
            <div className="bg-trading-green/5 rounded-lg p-3 text-xs text-trading-green flex items-center gap-2">
              <Wifi size={14} /> Following real market prices
            </div>
          )}
        </div>

        {marketMode === 'manual' && (
          <div className="glass-card rounded-xl p-5 space-y-3">
            <h3 className="font-bold text-foreground mb-1">Price Direction</h3>
            <button onClick={() => onForceDirection(forcedDirection === 'up' ? null : 'up')}
              className={`w-full py-4 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all ${
                forcedDirection === 'up' ? 'gradient-green-btn text-primary-foreground glow-green' : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}>
              <TrendingUp size={18} /> Force UP {forcedDirection === 'up' && '(ACTIVE)'}
            </button>
            <button onClick={() => onForceDirection(forcedDirection === 'down' ? null : 'down')}
              className={`w-full py-4 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all ${
                forcedDirection === 'down' ? 'gradient-red-btn text-destructive-foreground glow-red' : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}>
              <TrendingDown size={18} /> Force DOWN {forcedDirection === 'down' && '(ACTIVE)'}
            </button>
            {forcedDirection && (
              <button onClick={() => onForceDirection(null)} className="w-full py-3 rounded-xl text-xs font-semibold text-muted-foreground bg-secondary/50 hover:text-foreground transition-all">
                Reset to Neutral
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
