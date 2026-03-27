import { useEffect, useRef, useState } from 'react';
import { BarChart3, TrendingUp, AreaChart, CandlestickChart, Activity } from 'lucide-react';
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
  if (expiry <= 30) return '1';
  if (expiry <= 60) return '1';
  if (expiry <= 180) return '3';
  if (expiry <= 300) return '5';
  if (expiry <= 600) return '5';
  if (expiry <= 900) return '15';
  if (expiry <= 1800) return '30';
  return '60';
}

// Comprehensive TradingView symbol map for ALL assets
const TV_SYMBOL_MAP: Record<string, string> = {
  // Crypto
  'BTC/USD': 'BINANCE:BTCUSDT',
  'ETH/USD': 'BINANCE:ETHUSDT',
  'BNB/USD': 'BINANCE:BNBUSDT',
  'SOL/USD': 'BINANCE:SOLUSDT',
  'XRP/USD': 'BINANCE:XRPUSDT',
  'DOGE/USD': 'BINANCE:DOGEUSDT',
  'ADA/USD': 'BINANCE:ADAUSDT',
  'AVAX/USD': 'BINANCE:AVAXUSDT',
  'DOT/USD': 'BINANCE:DOTUSDT',
  'MATIC/USD': 'BINANCE:MATICUSDT',
  'LINK/USD': 'BINANCE:LINKUSDT',
  'TRX/USD': 'BINANCE:TRXUSDT',
  'SHIB/USD': 'BINANCE:SHIBUSDT',
  'LTC/USD': 'BINANCE:LTCUSDT',
  'UNI/USD': 'BINANCE:UNIUSDT',
  'ATOM/USD': 'BINANCE:ATOMUSDT',
  'APT/USD': 'BINANCE:APTUSDT',
  'ARB/USD': 'BINANCE:ARBUSDT',
  'OP/USD': 'BINANCE:OPUSDT',
  'FIL/USD': 'BINANCE:FILUSDT',
  'NEAR/USD': 'BINANCE:NEARUSDT',
  'INJ/USD': 'BINANCE:INJUSDT',
  'SUI/USD': 'BINANCE:SUIUSDT',
  'PEPE/USD': 'BINANCE:PEPEUSDT',
  'WIF/USD': 'BINANCE:WIFUSDT',
  'RENDER/USD': 'BINANCE:RENDERUSDT',
  'FET/USD': 'BINANCE:FETUSDT',
  'AAVE/USD': 'BINANCE:AAVEUSDT',
  'ETC/USD': 'BINANCE:ETCUSDT',
  'ALGO/USD': 'BINANCE:ALGOUSDT',

  // Forex
  'EUR/USD': 'FX:EURUSD',
  'GBP/USD': 'FX:GBPUSD',
  'USD/JPY': 'FX:USDJPY',
  'USD/CHF': 'FX:USDCHF',
  'AUD/USD': 'FX:AUDUSD',
  'USD/CAD': 'FX:USDCAD',
  'NZD/USD': 'FX:NZDUSD',
  'EUR/GBP': 'FX:EURGBP',
  'EUR/JPY': 'FX:EURJPY',
  'GBP/JPY': 'FX:GBPJPY',
  'USD/INR': 'FX:USDINR',
  'USD/SGD': 'FX:USDSGD',
  'USD/HKD': 'FX:USDHKD',
  'USD/TRY': 'FX:USDTRY',
  'USD/ZAR': 'FX:USDZAR',

  // US Stocks
  'AAPL': 'NASDAQ:AAPL',
  'MSFT': 'NASDAQ:MSFT',
  'GOOGL': 'NASDAQ:GOOGL',
  'AMZN': 'NASDAQ:AMZN',
  'NVDA': 'NASDAQ:NVDA',
  'META': 'NASDAQ:META',
  'TSLA': 'NASDAQ:TSLA',
  'NFLX': 'NASDAQ:NFLX',
  'AMD': 'NASDAQ:AMD',
  'INTC': 'NASDAQ:INTC',
  'DIS': 'NYSE:DIS',
  'BA': 'NYSE:BA',
  'V': 'NYSE:V',
  'JPM': 'NYSE:JPM',
  'WMT': 'NYSE:WMT',
  'KO': 'NYSE:KO',
  'PFE': 'NYSE:PFE',
  'COIN': 'NASDAQ:COIN',

  // Indian Stocks (BSE works in free TradingView widget)
  'RELIANCE': 'BSE:RELIANCE',
  'TCS': 'BSE:TCS',
  'INFY': 'BSE:INFY',
  'HDFCBANK': 'BSE:HDFCBANK',
  'TATAMOTORS': 'BSE:TATAMOTORS',
  'WIPRO': 'BSE:WIPRO',
  'ADANIENT': 'BSE:ADANIENT',
  'BAJFINANCE': 'BSE:BAJFINANCE',
  'ITC': 'BSE:ITC',
  'SBIN': 'BSE:SBIN',

  // Indices
  'NIFTY50': 'TVC:NIFTY',
  'SENSEX': 'BSE:SENSEX',
  'BANKNIFTY': 'BSE:BANKNIFTY',
  'SPX500': 'SP:SPX',
  'NASDAQ': 'NASDAQ:NDX',
  'DJI': 'DJ:DJI',
  'FTSE100': 'TVC:UKX',
  'DAX40': 'XETR:DAX',
  'NIKKEI': 'TVC:NI225',
  'HANGSENG': 'TVC:HSI',

  // Metals
  'GOLD': 'TVC:GOLD',
  'SILVER': 'TVC:SILVER',
  'PLATINUM': 'TVC:PLATINUM',
  'PALLADIUM': 'TVC:PALLADIUM',
  'COPPER': 'TVC:COPPER',

  // Energy
  'CRUDE': 'TVC:USOIL',
  'BRENT': 'TVC:UKOIL',
  'NATGAS': 'TVC:NATGAS',
  'GASOLINE': 'NYMEX:RB1!',
  'HEATING': 'NYMEX:HO1!',

  // Agriculture
  'WHEAT': 'CBOT:ZW1!',
  'CORN': 'CBOT:ZC1!',
  'SOYBEAN': 'CBOT:ZS1!',
  'COFFEE': 'ICEUS:KC1!',
  'COTTON': 'ICEUS:CT1!',
  'SUGAR': 'ICEUS:SB1!',
  'COCOA': 'ICEUS:CC1!',
  'RICE': 'CBOT:ZR1!',
};

const TIMEFRAME_OPTIONS = [
  { label: '1m', value: '1' },
  { label: '3m', value: '3' },
  { label: '5m', value: '5' },
  { label: '15m', value: '15' },
  { label: '30m', value: '30' },
  { label: '1h', value: '60' },
  { label: '4h', value: '240' },
  { label: '1d', value: 'D' },
  { label: '1w', value: 'W' },
  { label: '1M', value: 'M' },
];

// Chart style: 1=Candles, 2=Bars, 3=Line, 8=Heikin Ashi, 9=Hollow Candles, 0=Area
type ChartStyleKey = '1' | '2' | '3' | '8' | '9' | '0';
const CHART_STYLES: { key: ChartStyleKey; label: string; icon: React.ReactNode }[] = [
  { key: '1', label: 'Candles', icon: <BarChart3 size={13} /> },
  { key: '9', label: 'Hollow', icon: <CandlestickChart size={13} /> },
  { key: '2', label: 'Bars', icon: <Activity size={13} /> },
  { key: '3', label: 'Line', icon: <TrendingUp size={13} /> },
  { key: '0', label: 'Area', icon: <AreaChart size={13} /> },
  { key: '8', label: 'Heikin', icon: <BarChart3 size={13} /> },
];

export function TradingChart({ priceHistory, currentPrice, direction, activeTrades, symbol = 'BTC/USD', expiryTime }: TradingChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<any>(null);
  const [chartStyle, setChartStyle] = useState<ChartStyleKey>('1');
  const [manualTimeframe, setManualTimeframe] = useState<string | null>(null);

  useEffect(() => { setManualTimeframe(null); }, [expiryTime]);

  const timeframe = manualTimeframe || (expiryTime ? expiryToInterval(expiryTime) : '1');
  const tvSymbol = TV_SYMBOL_MAP[symbol] || 'BINANCE:BTCUSDT';

  useEffect(() => {
    if (!containerRef.current) return;
    containerRef.current.innerHTML = '';

    const createWidget = () => {
      if (!containerRef.current || !(window as any).TradingView) return;

      try {
        widgetRef.current = new (window as any).TradingView.widget({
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
          hide_top_toolbar: false,
          hide_legend: false,
          save_image: true,
          hide_volume: false,
          hide_side_toolbar: false,
          backgroundColor: '#131722',
          gridColor: 'rgba(42, 46, 57, 0.4)',
          studies: [
            'MASimple@tv-basicstudies',
            'Volume@tv-basicstudies',
          ],
          drawings_access: { type: 'black', tools: [{ name: 'Regression Trend' }] },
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
            'mainSeriesProperties.hollowCandleStyle.upColor': '#26a69a',
            'mainSeriesProperties.hollowCandleStyle.downColor': '#ef5350',
            'mainSeriesProperties.hollowCandleStyle.borderUpColor': '#26a69a',
            'mainSeriesProperties.hollowCandleStyle.borderDownColor': '#ef5350',
            'mainSeriesProperties.barStyle.upColor': '#26a69a',
            'mainSeriesProperties.barStyle.downColor': '#ef5350',
            'mainSeriesProperties.lineStyle.color': '#2962FF',
            'mainSeriesProperties.lineStyle.linewidth': 2,
            'mainSeriesProperties.areaStyle.color1': 'rgba(41, 98, 255, 0.28)',
            'mainSeriesProperties.areaStyle.color2': 'rgba(41, 98, 255, 0.05)',
            'mainSeriesProperties.areaStyle.linecolor': '#2962FF',
            'mainSeriesProperties.areaStyle.linewidth': 2,
            'mainSeriesProperties.haStyle.upColor': '#26a69a',
            'mainSeriesProperties.haStyle.downColor': '#ef5350',
            'mainSeriesProperties.haStyle.borderUpColor': '#26a69a',
            'mainSeriesProperties.haStyle.borderDownColor': '#ef5350',
            'mainSeriesProperties.haStyle.wickUpColor': '#26a69a',
            'mainSeriesProperties.haStyle.wickDownColor': '#ef5350',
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
            'volume_force_overlay',
          ],
          enabled_features: [
            'use_localstorage_for_settings',
            'side_toolbar_in_fullscreen_mode',
            'header_in_fullscreen_mode',
            'items_favoriting',
            'save_chart_properties_to_local_storage',
            'drawing_templates',
          ],
        });
      } catch (e) {
        console.error('TradingView widget error:', e);
      }
    };

    // If TradingView is already loaded, create widget directly
    if ((window as any).TradingView) {
      createWidget();
    } else {
      // Load script only once
      const existingScript = document.querySelector('script[src="https://s3.tradingview.com/tv.js"]');
      if (existingScript) {
        // Script exists but TradingView not ready yet, wait for it
        const checkInterval = setInterval(() => {
          if ((window as any).TradingView) {
            clearInterval(checkInterval);
            createWidget();
          }
        }, 100);
        return () => {
          clearInterval(checkInterval);
          if (containerRef.current) containerRef.current.innerHTML = '';
        };
      } else {
        const script = document.createElement('script');
        script.src = 'https://s3.tradingview.com/tv.js';
        script.async = true;
        script.onload = createWidget;
        document.head.appendChild(script);
      }
    }

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [tvSymbol, chartStyle, timeframe]);

  return (
    <div className="relative flex-1 flex bg-trading-chart-bg trading-chart-container overflow-hidden">
      {/* Timeframe + Chart type sidebar */}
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
          <span className="text-[7px] md:text-[8px] font-bold text-muted-foreground uppercase tracking-wider mb-1 text-center">Style</span>
          {CHART_STYLES.map(s => (
            <button
              key={s.key}
              onClick={() => setChartStyle(s.key)}
              className={`w-9 md:w-10 py-1.5 rounded flex flex-col items-center justify-center gap-0.5 transition-all ${
                chartStyle === s.key ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
              }`}
              title={s.label}
            >
              {s.icon}
              <span className="text-[7px] font-bold">{s.label}</span>
            </button>
          ))}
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
