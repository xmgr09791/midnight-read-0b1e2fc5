import { Minus, Plus, TrendingUp, TrendingDown, Clock } from 'lucide-react';
import { useState } from 'react';
import { playTradeSound } from '@/lib/sounds';

interface ExecutionPanelProps {
  investmentAmount: number;
  onAmountChange: (amount: number) => void;
  expiryTime: number;
  onExpiryChange: (time: number) => void;
  onTrade: (direction: 'higher' | 'lower') => void;
  balance: number;
  payout: number;
}

const EXPIRY_OPTIONS = [
  { label: '5s', value: 5 },
  { label: '10s', value: 10 },
  { label: '15s', value: 15 },
  { label: '20s', value: 20 },
  { label: '30s', value: 30 },
  { label: '1m', value: 60 },
  { label: '2m', value: 120 },
  { label: '5m', value: 300 },
  { label: '10m', value: 600 },
  { label: '15m', value: 900 },
  { label: '30m', value: 1800 },
  { label: '1h', value: 3600 },
];

export function ExecutionPanel({ investmentAmount, onAmountChange, expiryTime, onExpiryChange, onTrade, balance, payout }: ExecutionPanelProps) {
  const [showExpiry, setShowExpiry] = useState(false);
  const [higherPressed, setHigherPressed] = useState(false);
  const [lowerPressed, setLowerPressed] = useState(false);
  const potentialProfit = investmentAmount * (payout / 100);
  const selectedExpiry = EXPIRY_OPTIONS.find(e => e.value === expiryTime) || EXPIRY_OPTIONS[0];

  const ExpiryGrid = ({ className = '' }: { className?: string }) => (
    <div className={`grid grid-cols-3 gap-1.5 ${className}`}>
      {EXPIRY_OPTIONS.map(opt => (
        <button
          key={opt.value}
          onClick={() => { onExpiryChange(opt.value); setShowExpiry(false); }}
          className={`py-2 rounded-lg text-xs font-bold transition-all ${
            opt.value === expiryTime
              ? 'bg-primary/15 text-primary border border-primary/30'
              : 'bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );

  const adjustAmount = (delta: number) => {
    const newAmount = Math.max(1, Math.min(balance, investmentAmount + delta));
    onAmountChange(newAmount);
  };

  const handleTrade = (direction: 'higher' | 'lower') => {
    playTradeSound();
    if (direction === 'higher') {
      setHigherPressed(true);
      setTimeout(() => setHigherPressed(false), 600);
    } else {
      setLowerPressed(true);
      setTimeout(() => setLowerPressed(false), 600);
    }
    onTrade(direction);
  };

  return (
    <>
      {/* ===== DESKTOP: Side panel ===== */}
      <div className="hidden md:flex w-[280px] lg:w-[300px] trading-panel-bg border-l border-border flex-col">
        {/* Investment Amount */}
        <div className="p-4 space-y-3">
          <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em]">Investment</label>
          <div className="flex items-center gap-2">
            <button
              onClick={() => adjustAmount(-10)}
              className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-foreground hover:bg-secondary/80 transition-all active:scale-90"
            >
              <Minus size={16} />
            </button>
            <div className="flex-1 relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-mono">$</span>
              <input
                type="number"
                value={investmentAmount}
                onChange={e => {
                  const v = parseInt(e.target.value) || 0;
                  onAmountChange(Math.max(1, Math.min(balance, v)));
                }}
                className="w-full h-10 bg-secondary border border-border rounded-lg text-center text-foreground font-mono font-bold text-lg pl-6 focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/30 transition-all"
              />
            </div>
            <button
              onClick={() => adjustAmount(10)}
              className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-foreground hover:bg-secondary/80 transition-all active:scale-90"
            >
              <Plus size={16} />
            </button>
          </div>

          {/* Quick amounts */}
          <div className="flex gap-1.5">
            {[10, 50, 100, 500].map(amount => (
              <button
                key={amount}
                onClick={() => onAmountChange(Math.min(balance, amount))}
                className={`flex-1 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  investmentAmount === amount
                    ? 'bg-primary/15 text-primary border border-primary/25'
                    : 'bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80'
                }`}
              >
                ${amount}
              </button>
            ))}
          </div>
        </div>

        {/* Expiry Time Dropdown with Grid */}
        <div className="px-4 pb-3 relative">
          <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-2 block flex items-center gap-1">
            <Clock size={10} /> Trade Duration
          </label>
          <button
            onClick={() => setShowExpiry(!showExpiry)}
            className="w-full h-10 bg-secondary border border-border rounded-lg flex items-center justify-between px-3 text-foreground font-semibold text-sm hover:bg-secondary/80 transition-all"
          >
            <span>{selectedExpiry.label}</span>
            <span className="text-primary font-mono font-bold">{selectedExpiry.label}</span>
          </button>
          {showExpiry && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setShowExpiry(false)} />
              <div className="absolute left-4 right-4 bottom-full mb-1 bg-card border border-border rounded-xl shadow-2xl z-40 p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Clock size={10} /> Trade Duration
                  </span>
                  <span className="text-xs font-bold text-primary font-mono">{selectedExpiry.label}</span>
                </div>
                <ExpiryGrid />
              </div>
            </>
          )}
        </div>

        {/* Profit display */}
        <div className="px-4 pb-4">
          <div className="glass-card rounded-lg p-3 flex justify-between items-center">
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Profit</span>
            <span className="font-mono font-bold text-trading-green text-sm">
              +${potentialProfit.toFixed(2)} <span className="text-xs text-trading-green/70">({payout}%)</span>
            </span>
          </div>
        </div>

        {/* Trade Buttons */}
        <div className="px-4 pb-4 mt-auto space-y-3">
          <button
            onClick={() => handleTrade('higher')}
            className={`w-full h-[56px] lg:h-[64px] rounded-xl font-extrabold text-[15px] lg:text-[16px] tracking-wide flex items-center justify-center gap-3 transition-all relative overflow-hidden group ${
              higherPressed
                ? 'scale-[0.95] brightness-125'
                : 'hover:brightness-110 hover:scale-[1.02] active:scale-[0.97]'
            }`}
            style={{
              background: 'linear-gradient(135deg, hsl(153 100% 45%) 0%, hsl(140 80% 35%) 50%, hsl(153 100% 50%) 100%)',
              boxShadow: higherPressed
                ? '0 0 40px hsl(153 100% 50% / 0.7), inset 0 2px 0 hsl(153 100% 70% / 0.5)'
                : '0 0 20px hsl(153 100% 50% / 0.4), inset 0 1px 0 hsl(153 100% 70% / 0.4)',
            }}
          >
            <div className={`absolute inset-0 flex items-center justify-center opacity-10 ${higherPressed ? 'animate-pulse' : ''}`}>
              <TrendingUp size={80} strokeWidth={1} className="text-primary-foreground" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            <TrendingUp size={22} strokeWidth={3} className="relative z-10 text-primary-foreground" />
            <span className="relative z-10 text-primary-foreground neon-text-green">HIGHER</span>
            <span className="relative z-10 text-primary-foreground/60 text-xs font-mono">▲ UP</span>
          </button>

          <button
            onClick={() => handleTrade('lower')}
            className={`w-full h-[56px] lg:h-[64px] rounded-xl font-extrabold text-[15px] lg:text-[16px] tracking-wide flex items-center justify-center gap-3 transition-all relative overflow-hidden group ${
              lowerPressed
                ? 'scale-[0.95] brightness-125'
                : 'hover:brightness-110 hover:scale-[1.02] active:scale-[0.97]'
            }`}
            style={{
              background: 'linear-gradient(135deg, hsl(345 100% 55%) 0%, hsl(355 80% 40%) 50%, hsl(345 100% 60%) 100%)',
              boxShadow: lowerPressed
                ? '0 0 40px hsl(345 100% 60% / 0.7), inset 0 2px 0 hsl(345 100% 75% / 0.5)'
                : '0 0 20px hsl(345 100% 60% / 0.4), inset 0 1px 0 hsl(345 100% 75% / 0.4)',
            }}
          >
            <div className={`absolute inset-0 flex items-center justify-center opacity-10 ${lowerPressed ? 'animate-pulse' : ''}`}>
              <TrendingDown size={80} strokeWidth={1} className="text-destructive-foreground" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            <TrendingDown size={22} strokeWidth={3} className="relative z-10 text-destructive-foreground" />
            <span className="relative z-10 text-destructive-foreground neon-text-red">LOWER</span>
            <span className="relative z-10 text-destructive-foreground/60 text-xs font-mono">▼ DOWN</span>
          </button>
        </div>
      </div>

      {/* ===== MOBILE: Bottom overlay panel ===== */}
      <div className="md:hidden fixed bottom-14 left-0 right-0 z-20 trading-panel-bg border-t border-border">
        {/* Compact row: Time | Amount | Profit */}
        <div className="flex items-center gap-1.5 px-2 py-2">
          {/* Expiry selector */}
          <div className="relative">
            <button
              onClick={() => setShowExpiry(!showExpiry)}
              className="h-8 px-2.5 bg-secondary border border-border rounded-lg flex items-center gap-1 text-foreground font-semibold text-[11px]"
            >
              <Clock size={10} className="text-primary" />
              <span>{selectedExpiry.label}</span>
            </button>
            {showExpiry && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setShowExpiry(false)} />
                <div className="absolute bottom-full left-0 mb-1 w-52 bg-popover border border-border rounded-xl shadow-2xl z-40 p-3">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Trade Duration</p>
                  <ExpiryGrid />
                </div>
              </>
            )}
          </div>

          {/* Amount controls */}
          <div className="flex items-center gap-1 flex-1">
            <button
              onClick={() => adjustAmount(-10)}
              className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-foreground active:scale-90"
            >
              <Minus size={12} />
            </button>
            <div className="flex-1 relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-[10px] font-mono">$</span>
              <input
                type="number"
                value={investmentAmount}
                onChange={e => {
                  const v = parseInt(e.target.value) || 0;
                  onAmountChange(Math.max(1, Math.min(balance, v)));
                }}
                className="w-full h-8 bg-secondary border border-border rounded-lg text-center text-foreground font-mono font-bold text-sm pl-4 focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
              />
            </div>
            <button
              onClick={() => adjustAmount(10)}
              className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-foreground active:scale-90"
            >
              <Plus size={12} />
            </button>
          </div>

          {/* Profit badge */}
          <div className="px-2 py-1 rounded-lg bg-secondary/50 text-right">
            <div className="text-[8px] text-muted-foreground font-semibold uppercase">Profit</div>
            <div className="font-mono font-bold text-trading-green text-[11px]">+${potentialProfit.toFixed(0)}</div>
          </div>
        </div>

        {/* Quick amounts row */}
        <div className="flex gap-1 px-2 pb-1.5">
          {[10, 50, 100, 500].map(amount => (
            <button
              key={amount}
              onClick={() => onAmountChange(Math.min(balance, amount))}
              className={`flex-1 py-1 rounded text-[10px] font-bold transition-all ${
                investmentAmount === amount
                  ? 'bg-primary/15 text-primary border border-primary/25'
                  : 'bg-secondary/50 text-muted-foreground'
              }`}
            >
              ${amount}
            </button>
          ))}
        </div>

        {/* Trade buttons */}
        <div className="flex gap-2 px-2 pb-2">
          <button
            onClick={() => handleTrade('higher')}
            className={`flex-1 h-[48px] rounded-xl font-extrabold text-[14px] flex items-center justify-center gap-2 transition-all relative overflow-hidden ${
              higherPressed ? 'scale-[0.95] brightness-125' : 'active:scale-[0.97]'
            }`}
            style={{
              background: 'linear-gradient(135deg, hsl(153 100% 45%), hsl(153 100% 50%))',
              boxShadow: '0 0 15px hsl(153 100% 50% / 0.4)',
            }}
          >
            <TrendingUp size={18} strokeWidth={3} className="text-primary-foreground" />
            <span className="text-primary-foreground">UP</span>
          </button>

          <button
            onClick={() => handleTrade('lower')}
            className={`flex-1 h-[48px] rounded-xl font-extrabold text-[14px] flex items-center justify-center gap-2 transition-all relative overflow-hidden ${
              lowerPressed ? 'scale-[0.95] brightness-125' : 'active:scale-[0.97]'
            }`}
            style={{
              background: 'linear-gradient(135deg, hsl(345 100% 55%), hsl(345 100% 60%))',
              boxShadow: '0 0 15px hsl(345 100% 60% / 0.4)',
            }}
          >
            <TrendingDown size={18} strokeWidth={3} className="text-destructive-foreground" />
            <span className="text-destructive-foreground">DOWN</span>
          </button>
        </div>
      </div>
    </>
  );
}
