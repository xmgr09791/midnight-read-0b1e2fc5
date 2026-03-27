import { ChevronDown, Wallet, ArrowLeftRight, Plus, LogIn, LogOut, User, Users } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { AssetWithPrice } from '@/hooks/useAssetManager';

interface Asset {
  symbol: string;
  name: string;
  payout: number;
}

interface TopBarProps {
  selectedAsset: Asset;
  assets: Asset[];
  onAssetChange: (asset: Asset) => void;
  balance: number;
  isDemo: boolean;
  onToggleDemo: () => void;
  isLoggedIn?: boolean;
  userName?: string;
  onLoginClick?: () => void;
  onLogout?: () => void;
  liveAssets?: AssetWithPrice[];
  onlineUsers?: number;
}
function TickerStrip({ assets, selectedSymbol, onCoinClick }: { assets: AssetWithPrice[]; selectedSymbol: string; onCoinClick: (s: string) => void }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isPaused = useRef(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let raf: number;
    const speed = 0.5;
    const tick = () => {
      if (!isPaused.current && el) {
        el.scrollLeft += speed;
        // Reset to start for seamless loop
        if (el.scrollLeft >= el.scrollWidth / 2) {
          el.scrollLeft = 0;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const renderItem = (asset: AssetWithPrice, idx: number) => {
    const isPositive = asset.change24h >= 0;
    const isSelected = asset.symbol === selectedSymbol;
    return (
      <button
        key={`${asset.id}-${idx}`}
        onClick={() => onCoinClick(asset.symbol)}
        className={`flex items-center gap-1.5 md:gap-2 px-3 md:px-4 h-full border-r border-border/30 shrink-0 transition-all ${
          isSelected ? 'bg-primary/10 border-b-2 border-b-primary' : 'hover:bg-secondary/50'
        }`}
      >
        <span className={`text-[10px] md:text-[11px] font-bold ${isSelected ? 'text-primary' : 'text-foreground'}`}>
          {asset.symbol}
        </span>
        <span className="text-[10px] md:text-[11px] font-mono font-semibold text-muted-foreground">
          ${asset.livePrice > 0 ? asset.livePrice.toLocaleString('en-US', {
            minimumFractionDigits: asset.livePrice < 1 ? 4 : 2,
            maximumFractionDigits: asset.livePrice < 1 ? 4 : 2,
          }) : '—'}
        </span>
        <span className={`text-[9px] md:text-[10px] font-mono font-bold ${isPositive ? 'text-trading-green' : 'text-trading-red'}`}>
          {isPositive ? '+' : ''}{asset.change24h.toFixed(2)}%
        </span>
      </button>
    );
  };

  return (
    <div
      ref={scrollRef}
      onMouseEnter={() => { isPaused.current = true; }}
      onMouseLeave={() => { isPaused.current = false; }}
      onTouchStart={() => { isPaused.current = true; }}
      onTouchEnd={() => { isPaused.current = false; }}
      className="h-9 md:h-10 bg-card/80 border-b border-border/50 flex items-center overflow-x-auto scrollbar-hide gap-0"
    >
      {assets.map((a, i) => renderItem(a, i))}
      {assets.map((a, i) => renderItem(a, i + assets.length))}
    </div>
  );
}

export function TopBar({ selectedAsset, assets, onAssetChange, balance, isDemo, onToggleDemo, isLoggedIn, userName, onLoginClick, onLogout, liveAssets = [], onlineUsers = 0 }: TopBarProps) {
  const [showAssets, setShowAssets] = useState(false);
  const navigate = useNavigate();

  const handleCoinClick = (symbol: string) => {
    const asset = assets.find(a => a.symbol === symbol);
    if (asset) onAssetChange(asset);
  };

  return (
    <div className="flex flex-col">
      {/* Main header */}
      <header className="h-12 md:h-14 bg-card border-b border-border flex items-center px-2 md:px-4 gap-1.5 md:gap-3 relative z-20">
        {/* Asset Selector */}
        <div className="relative">
          <button
            onClick={() => setShowAssets(!showAssets)}
            className="flex items-center gap-1 md:gap-2 px-2 md:px-3 py-1.5 md:py-2 rounded-xl transition-all duration-300 hover:translate-y-[-1px] active:translate-y-[1px]"
            style={{
              background: 'linear-gradient(145deg, hsl(222 42% 15%), hsl(222 42% 9%))',
              boxShadow: '3px 3px 8px hsl(222 67% 2% / 0.6), -1px -1px 6px hsl(222 30% 18% / 0.3), inset 0 1px 1px hsl(222 30% 22% / 0.2)',
            }}
          >
            <span className="font-bold text-xs md:text-sm text-foreground truncate max-w-[70px] md:max-w-none">{selectedAsset.symbol}</span>
            <span className="text-[9px] md:text-[10px] font-mono font-bold text-trading-green bg-trading-green/10 px-1 md:px-1.5 py-0.5 rounded">
              {selectedAsset.payout}%
            </span>
            <ChevronDown size={12} className="text-muted-foreground hidden md:block" />
          </button>

          {showAssets && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setShowAssets(false)} />
              <div className="absolute top-full left-0 mt-1 w-56 md:w-60 bg-popover border border-border rounded-xl shadow-2xl z-40 py-1 overflow-hidden max-h-[60vh] overflow-y-auto">
                {assets.map(asset => (
                  <button
                    key={asset.symbol}
                    onClick={() => { onAssetChange(asset); setShowAssets(false); }}
                    className={`w-full flex items-center justify-between px-3 md:px-4 py-2.5 md:py-3 hover:bg-secondary/50 transition-all duration-200 hover:translate-x-1 ${
                      asset.symbol === selectedAsset.symbol ? 'bg-secondary' : ''
                    }`}
                  >
                    <div className="text-left">
                      <div className="text-xs md:text-sm font-semibold text-foreground">{asset.symbol}</div>
                      <div className="text-[10px] md:text-[11px] text-muted-foreground">{asset.name}</div>
                    </div>
                    <span className="text-[10px] md:text-xs font-mono font-bold text-trading-green">{asset.payout}%</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Online users */}
        {onlineUsers > 0 && (
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl transition-all duration-300 hover:translate-y-[-1px]"
            style={{
              background: 'linear-gradient(145deg, hsl(222 42% 14%), hsl(222 42% 9%))',
              boxShadow: '3px 3px 8px hsl(222 67% 2% / 0.5), -1px -1px 5px hsl(222 30% 16% / 0.3)',
            }}
          >
            <div className="w-2 h-2 rounded-full bg-trading-green animate-pulse glow-dot" />
            <Users size={12} className="text-trading-green icon-glow-green" />
            <span className="text-[10px] md:text-xs font-bold text-trading-green font-mono">
              {onlineUsers.toLocaleString()}
            </span>
            <span className="text-[9px] text-muted-foreground hidden md:inline">online</span>
          </div>
        )}

        <div className="flex-1" />

        {/* Account Toggle */}
        <button
          onClick={onToggleDemo}
          className="flex items-center gap-1 md:gap-2 px-2 md:px-3 py-1.5 md:py-2 rounded-xl transition-all duration-300 hover:translate-y-[-1px] active:translate-y-[1px]"
          style={{
            background: 'linear-gradient(145deg, hsl(222 42% 15%), hsl(222 42% 9%))',
            boxShadow: '3px 3px 8px hsl(222 67% 2% / 0.6), -1px -1px 5px hsl(222 30% 16% / 0.3)',
          }}
        >
          <div className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full ${isDemo ? 'bg-accent' : 'bg-trading-green glow-dot'}`} />
          <span className={`text-[10px] md:text-xs font-bold ${isDemo ? 'text-accent' : 'text-trading-green'}`}>
            {isDemo ? 'DEMO' : 'LIVE'}
          </span>
        </button>

        {/* Balance */}
        <div className="flex items-center gap-1 md:gap-2 px-2 md:px-3 py-1.5 md:py-2 rounded-xl transition-all duration-300"
          style={{
            background: 'linear-gradient(145deg, hsl(222 42% 14%), hsl(222 42% 9%))',
            boxShadow: '3px 3px 8px hsl(222 67% 2% / 0.5), -1px -1px 5px hsl(222 30% 16% / 0.3), inset 0 1px 1px hsl(222 30% 20% / 0.2)',
          }}
        >
          <Wallet size={12} className="text-primary icon-glow-green md:w-[14px] md:h-[14px]" />
          <span className="font-mono font-bold text-[11px] md:text-sm text-foreground">
            ${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        {/* Deposit & Withdrawal */}
        <button
          onClick={() => navigate('/deposit')}
          className="px-2.5 md:px-4 py-1.5 md:py-2 rounded-xl text-primary-foreground font-bold text-[10px] md:text-sm transition-all duration-300 hover:translate-y-[-2px] hover:brightness-110 active:translate-y-[1px] flex items-center gap-1"
          style={{
            background: 'linear-gradient(145deg, hsl(153 100% 50%), hsl(153 80% 38%))',
            boxShadow: '3px 3px 10px hsl(222 67% 2% / 0.7), -1px -1px 6px hsl(153 40% 25% / 0.3), 0 0 15px hsl(153 100% 50% / 0.25)',
          }}
        >
          <Plus size={12} strokeWidth={3} />
          <span className="hidden sm:inline">Deposit</span>
        </button>
        <button
          onClick={() => navigate('/withdrawal')}
          className="px-2.5 md:px-4 py-1.5 md:py-2 rounded-xl text-white font-bold text-[10px] md:text-sm transition-all duration-300 hover:translate-y-[-2px] hover:brightness-110 active:translate-y-[1px] flex items-center gap-1"
          style={{
            background: 'linear-gradient(145deg, hsl(345 100% 58%), hsl(345 80% 42%))',
            boxShadow: '3px 3px 10px hsl(222 67% 2% / 0.7), -1px -1px 6px hsl(345 40% 25% / 0.2), 0 0 12px hsl(345 100% 60% / 0.2)',
          }}
        >
          <span className="hidden sm:inline">Withdrawal</span>
          <span className="sm:hidden text-[10px]">W</span>
        </button>

        {/* Auth */}
        {isLoggedIn ? (
          <div className="hidden md:flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl transition-all duration-300 hover:translate-y-[-1px]"
              style={{
                background: 'linear-gradient(145deg, hsl(222 42% 14%), hsl(222 42% 9%))',
                boxShadow: '3px 3px 8px hsl(222 67% 2% / 0.5), -1px -1px 5px hsl(222 30% 16% / 0.3)',
              }}
            >
              <User size={12} className="text-primary icon-glow-green" />
              <span className="text-[10px] font-bold text-foreground">{userName}</span>
            </div>
            <button onClick={onLogout} className="icon-3d w-8 h-8 flex items-center justify-center">
              <LogOut size={14} className="text-muted-foreground" />
            </button>
          </div>
        ) : (
          <button
            onClick={onLoginClick}
            className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl text-foreground text-xs font-bold transition-all duration-300 hover:translate-y-[-2px] active:translate-y-[1px]"
            style={{
              background: 'linear-gradient(145deg, hsl(222 42% 15%), hsl(222 42% 9%))',
              boxShadow: '3px 3px 8px hsl(222 67% 2% / 0.6), -1px -1px 5px hsl(222 30% 16% / 0.3)',
            }}
          >
            <LogIn size={13} className="icon-glow-green text-primary" />
            Login
          </button>
        )}
      </header>

      {/* Coin ticker strip */}
      {liveAssets.length > 0 && (
        <TickerStrip assets={liveAssets} selectedSymbol={selectedAsset.symbol} onCoinClick={handleCoinClick} />
      )}
    </div>
  );
}
