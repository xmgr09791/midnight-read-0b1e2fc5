import { Shield, AlertTriangle, Gauge } from 'lucide-react';

export type RiskLevel = 'low' | 'medium' | 'high';

interface RiskManagerProps {
  riskLevel: RiskLevel;
  onRiskChange: (level: RiskLevel) => void;
  exchangeRate: number;
  onExchangeRateChange: (rate: number) => void;
  usdtPrice: number;
  onUsdtPriceChange: (price: number) => void;
  trxPrice: number;
  onTrxPriceChange: (price: number) => void;
}

const RISK_CONFIG = {
  low: { label: 'LOW', lossRate: 50, color: 'text-trading-green', bg: 'bg-trading-green/15', desc: '50% natural loss rate' },
  medium: { label: 'MEDIUM', lossRate: 60, color: 'text-trading-gold', bg: 'bg-trading-gold/15', desc: '60% loss rate - moderate profit' },
  high: { label: 'HIGH', lossRate: 70, color: 'text-trading-red', bg: 'bg-trading-red/15', desc: '70% loss rate - max platform profit' },
};

export function RiskManager({ riskLevel, onRiskChange, exchangeRate, onExchangeRateChange, usdtPrice, onUsdtPriceChange, trxPrice, onTrxPriceChange }: RiskManagerProps) {
  const config = RISK_CONFIG[riskLevel];

  return (
    <div className="space-y-4">
      {/* Global Risk Level */}
      <div className="glass-card rounded-xl p-5">
        <div className="flex items-center gap-2 mb-1">
          <Gauge size={16} className="text-trading-gold" />
          <h3 className="font-bold text-foreground">Platform Risk Level</h3>
        </div>
        <p className="text-[10px] text-muted-foreground mb-4">
          Controls automatic win/loss ratio for all users. Higher risk = more platform profit.
        </p>

        <div className="grid grid-cols-3 gap-2 mb-3">
          {(Object.entries(RISK_CONFIG) as [RiskLevel, typeof RISK_CONFIG.low][]).map(([level, cfg]) => (
            <button
              key={level}
              onClick={() => onRiskChange(level)}
              className={`py-3 rounded-xl font-bold text-sm flex flex-col items-center gap-1 transition-all ${
                riskLevel === level
                  ? `${cfg.bg} ${cfg.color} border border-current/20`
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              {level === 'high' && <AlertTriangle size={14} />}
              {level === 'medium' && <Gauge size={14} />}
              {level === 'low' && <Shield size={14} />}
              {cfg.label}
            </button>
          ))}
        </div>

        <div className={`rounded-lg p-3 text-xs flex items-center gap-2 ${config.bg} ${config.color}`}>
          <AlertTriangle size={14} />
          {config.desc} — System will auto-adjust trade outcomes
        </div>
      </div>

      {/* Exchange Rate */}
      <div className="glass-card rounded-xl p-5">
        <h3 className="font-bold text-foreground mb-1">Exchange Rate (USDT → INR)</h3>
        <p className="text-[10px] text-muted-foreground mb-3">
          Set the INR conversion rate. Applies across all pricing displays.
        </p>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">1 USDT =</span>
          <input
            type="number"
            value={exchangeRate}
            onChange={e => onExchangeRateChange(parseFloat(e.target.value) || 92)}
            className="w-24 h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground font-mono font-bold focus:outline-none focus:ring-1 focus:ring-primary/50"
          />
          <span className="text-sm font-bold text-foreground">INR</span>
        </div>
        <div className="mt-2 text-[10px] text-muted-foreground">
          Example: $100 = ₹{(100 * exchangeRate).toLocaleString()}
        </div>
      </div>
    </div>
  );
}
