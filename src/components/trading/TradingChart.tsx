import { useEffect, useRef, useState } from 'react';
import { BarChart3, TrendingUp } from 'lucide-react';
import type { PricePoint } from '@/hooks/usePriceGenerator';
import type { Trade } from '@/hooks/useTradingState';

interface TradingChartProps {
  priceHistory: PricePoint[];
  currentPrice: number;
  direction: 'up' | 'down' | 'neutral';
  activeTrades: Trade[];
  symbol?: string;
  expiryTime?: number;
}

// Map expiry seconds to best TradingView interval
function expiryToInterval(expiry: number): string {
  if (expiry <= 30) return '1';       // seconds trades → 1m candles
  if (expiry <= 60) return '1';       // 1m trade → 1m candles
  if (expiry <= 180) return '3';      // 2-3m → 3m candles
  if (expiry <= 300) return '5';      // 5m → 5m candles
  if (expiry <= 600) return '5';      // 10m → 5m candles
  if (expiry <= 900) return '15';     // 15m → 15m candles
  if (expiry <= 1800) return '30';    // 30m → 30m candles
  return '60';                        // 1h+ → 1h candles
}

// Map our symbols to TradingView symbols
const TV_SYMBOL_MAP: Record<string, string> = {
  'BTC/USD': 'BINANCE:BTCUSDT',
  'ETH/USD': 'BINANCE:ETHUSDT',
  'TRX/USD': 'BINANCE:TRXUSDT',
  'GOLD': 'TVC:GOLD',
  'EUR/USD': 'FX:EURUSD',
  'SOL/USD': 'BINANCE:SOLUSDT',
  'BNB/USD': 'BINANCE:BNBUSDT',
  'XRP/USD': 'BINANCE:XRPUSDT',
  'DOGE/USD': 'BINANCE:DOGEUSDT',
  'ADA/USD': 'BINANCE:ADAUSDT',
};

const TIMEFRAME_OPTIONS = [
  { label: '1m', value: '1' },
  { label: '5m', value: '5' },
  { label: '10m', value: '10' },
  { label: '15m', value: '15' },
  { label: '30m', value: '30' },
  { label: '1h', value: '60' },
  { label: '4h', value: '240' },
  { label: '1d', value: 'D' },
  { label: '7d', value: 'W' },
  { label: '1M', value: 'M' },
];

export function TradingChart({ priceHistory, currentPrice, direction, activeTrades, symbol = 'BTC/USD', expiryTime }: TradingChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<any>(null);
  const [chartStyle, setChartStyle] = useState<'1' | '3'>('1');
  const [manualTimeframe, setManualTimeframe] = useState<string | null>(null);

  // Reset manual override when trade duration changes
  useEffect(() => { setManualTimeframe(null); }, [expiryTime]);

  // Auto-sync from expiryTime, but allow manual override via sidebar
  const timeframe = manualTimeframe || (expiryTime ? expiryToInterval(expiryTime) : '1');

  const tvSymbol = TV_SYMBOL_MAP[symbol] || 'BINANCE:BTCUSDT';

  useEffect(() => {
    if (!containerRef.current) return;

    // Clear previous widget
    containerRef.current.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/tv.js';
    script.async = true;
    script.onload = () => {
      if (!containerRef.current) return;
      
      // @ts-ignore - TradingView widget
      widgetRef.current = new window.TradingView.widget({
        container_id: containerRef.current.id,
        autosize: true,
        symbol: tvSymbol,
        interval: timeframe,
        timezone: 'Etc/UTC',
        theme: 'dark',
        style: chartStyle,
        locale: 'en',
        toolbar_bg: '#131722',
        enable_publishing: false,
        allow_symbol_change: false,
        hide_top_toolbar: true,
        hide_legend: true,
        save_image: false,
        hide_volume: true,
        hide_side_toolbar: false,
        backgroundColor: '#131722',
        gridColor: 'rgba(42, 46, 57, 0.4)',
        overrides: {
          'paneProperties.background': '#131722',
          'paneProperties.backgroundType': 'solid',
          'paneProperties.vertGridProperties.color': 'rgba(42, 46, 57, 0.3)',
          'paneProperties.horzGridProperties.color': 'rgba(42, 46, 57, 0.3)',
          'scalesProperties.textColor': '#787b86',
          'scalesProperties.lineColor': 'rgba(42, 46, 57, 0.5)',
          'scalesProperties.fontSize': 11,
          'mainSeriesProperties.candleStyle.upColor': '#26a69a',
          'mainSeriesProperties.candleStyle.downColor': '#ef5350',
          'mainSeriesProperties.candleStyle.borderUpColor': '#26a69a',
          'mainSeriesProperties.candleStyle.borderDownColor': '#ef5350',
          'mainSeriesProperties.candleStyle.wickUpColor': '#26a69a',
          'mainSeriesProperties.candleStyle.wickDownColor': '#ef5350',
          'mainSeriesProperties.priceLineColor': '#3d85c6',
          'mainSeriesProperties.priceLineWidth': 1,
          'mainSeriesProperties.crossHairProperties.color': '#758696',
          'mainSeriesProperties.crossHairProperties.style': 2,
        },
        loading_screen: { backgroundColor: '#131722', foregroundColor: '#26a69a' },
        disabled_features: [
          'header_symbol_search',
          'header_compare',
          'display_market_status',
          'go_to_date',
          'header_screenshot',
          'header_undo_redo',
          'header_saveload',
          'header_settings',
          'header_fullscreen_button',
          'left_toolbar',
          'control_bar',
          'timeframes_toolbar',
          'volume_force_overlay',
        ],
        enabled_features: [
          'use_localstorage_for_settings',
          'hide_left_toolbar_by_default',
        ],
      });
    };
    document.head.appendChild(script);

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [tvSymbol, chartStyle, timeframe]);

  return (
    <div className="relative flex-1 flex bg-trading-chart-bg trading-chart-container overflow-hidden">
      {/* Candle Timeframe sidebar */}
      <div className="w-11 md:w-12 flex flex-col items-center py-2 gap-0.5 bg-card/80 border-r border-border/50 overflow-y-auto scrollbar-hide z-10 shrink-0">
        <span className="text-[7px] md:text-[8px] font-bold text-muted-foreground uppercase tracking-wider mb-1">TF</span>
        {TIMEFRAME_OPTIONS.map(tf => (
          <button
            key={tf.value}
            onClick={() => setManualTimeframe(tf.value)}
            className={`w-9 md:w-10 py-1.5 rounded text-[10px] md:text-[11px] font-bold transition-all ${
              timeframe === tf.value
                ? 'bg-primary/15 text-primary border border-primary/30'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
            }`}
          >
            {tf.label}
          </button>
        ))}
        {/* Chart type toggles */}
        <div className="mt-2 pt-2 border-t border-border/50 flex flex-col gap-0.5">
          <button
            onClick={() => setChartStyle('1')}
            className={`w-9 md:w-10 py-1.5 rounded flex items-center justify-center transition-all ${chartStyle === '1' ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            title="Candlestick"
          >
            <BarChart3 size={14} />
          </button>
          <button
            onClick={() => setChartStyle('3')}
            className={`w-9 md:w-10 py-1.5 rounded flex items-center justify-center transition-all ${chartStyle === '3' ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            title="Line"
          >
            <TrendingUp size={14} />
          </button>
        </div>
      </div>

      {/* Chart area */}
      <div className="relative flex-1 overflow-hidden">
      {/* Active trades overlay */}
      {activeTrades.length > 0 && (
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
          {activeTrades.map(trade => {
            const isWinning = trade.direction === 'higher'
              ? currentPrice > trade.entryPrice
              : currentPrice < trade.entryPrice;
            const pnl = trade.direction === 'higher'
              ? currentPrice - trade.entryPrice
              : trade.entryPrice - currentPrice;
            const pnlPercent = ((pnl / trade.entryPrice) * 100).toFixed(2);
            
            return (
              <div
                key={trade.id}
                className={`glass-card rounded-lg px-3 py-1.5 flex items-center gap-2 text-[11px] font-mono ${
                  isWinning ? 'neon-border-green' : 'neon-border-red'
                }`}
              >
                <span className={`font-bold ${isWinning ? 'text-trading-green' : 'text-trading-red'}`}>
                  {trade.direction === 'higher' ? '▲' : '▼'} ${trade.amount}
                </span>
                <span className="text-muted-foreground">@{trade.entryPrice.toFixed(2)}</span>
                <span className={`font-bold ${isWinning ? 'text-trading-green neon-text-green' : 'text-trading-red neon-text-red'}`}>
                  {isWinning ? '+' : ''}{pnlPercent}%
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Current price badge */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-2.5 glass-card rounded-xl px-4 py-2">
        <div className={`w-2.5 h-2.5 rounded-full animate-pulse-glow ${direction === 'up' ? 'bg-trading-green glow-dot' : direction === 'down' ? 'bg-trading-red glow-dot-red' : 'bg-muted-foreground'}`} />
        <span className={`font-mono font-bold text-base tracking-tight ${direction === 'up' ? 'text-trading-green neon-text-green' : direction === 'down' ? 'text-trading-red neon-text-red' : 'text-foreground'}`}>
          ${currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      </div>

      {/* TradingView Widget */}
      <div
        id="tradingview-widget"
        ref={containerRef}
        className="absolute inset-0"
      />
      </div>
    </div>
  );
}
