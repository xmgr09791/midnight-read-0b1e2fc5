import { Gauge } from 'lucide-react';
import { RiskManager, type RiskLevel } from '@/components/trading/RiskManager';

interface AdminRiskPageProps {
  riskLevel: RiskLevel;
  onRiskChange: (level: RiskLevel) => void;
  exchangeRate: number;
  onExchangeRateChange: (rate: number) => void;
  usdtPrice: number;
  onUsdtPriceChange: (price: number) => void;
  trxPrice: number;
  onTrxPriceChange: (price: number) => void;
}

export default function AdminRiskPage({ riskLevel, onRiskChange, exchangeRate, onExchangeRateChange, usdtPrice, onUsdtPriceChange, trxPrice, onTrxPriceChange }: AdminRiskPageProps) {
  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Gauge size={24} className="text-trading-gold" />
          <h1 className="text-xl font-extrabold text-foreground">Risk & Exchange Rates</h1>
        </div>
        <RiskManager riskLevel={riskLevel} onRiskChange={onRiskChange} exchangeRate={exchangeRate} onExchangeRateChange={onExchangeRateChange} usdtPrice={usdtPrice} onUsdtPriceChange={onUsdtPriceChange} trxPrice={trxPrice} onTrxPriceChange={onTrxPriceChange} />
      </div>
    </div>
  );
}
