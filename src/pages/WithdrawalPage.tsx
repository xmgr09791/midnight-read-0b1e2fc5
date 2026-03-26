import { useState, useEffect } from 'react';
import { ArrowLeft, Wallet, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { sendNotification } from '@/lib/notifications';

interface WithdrawalPageProps {
  balance: number;
  isDemo: boolean;
  requireAuth: () => boolean;
  userId?: string;
  userName?: string;
  userEmail?: string;
}

const METHODS = [
  { id: 'USDT', label: 'USDT (TRC20)', icon: '₮', min: 10 },
  { id: 'TRX', label: 'TRX', icon: '◈', min: 50 },
  { id: 'INR', label: 'INR (UPI/Bank)', icon: '₹', min: 500 },
];

export default function WithdrawalPage({ balance, isDemo, requireAuth, userId, userName, userEmail }: WithdrawalPageProps) {
  const navigate = useNavigate();
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('USDT');
  const [walletAddress, setWalletAddress] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [tdsPercent, setTdsPercent] = useState(5);
  const [usdtPrice, setUsdtPrice] = useState(93.5);
  const [trxPrice, setTrxPrice] = useState(0.27);
  const [enabledMethods, setEnabledMethods] = useState({ usdt: true, trx: true, inr: true });

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await (supabase as any).from('admin_settings').select('tds_percentage, usdt_price, trx_price, withdraw_usdt_enabled, withdraw_trx_enabled, withdraw_inr_enabled').eq('id', 1).single();
      if (data) {
        setTdsPercent(Number(data.tds_percentage) || 5);
        setUsdtPrice(Number(data.usdt_price) || 93.5);
        setTrxPrice(Number(data.trx_price) || 0.27);
        setEnabledMethods({
          usdt: data.withdraw_usdt_enabled ?? true,
          trx: data.withdraw_trx_enabled ?? true,
          inr: data.withdraw_inr_enabled ?? true,
        });
      }
    };
    fetchSettings();
  }, []);

  const availableMethods = METHODS.filter(m => 
    (m.id === 'USDT' && enabledMethods.usdt) ||
    (m.id === 'TRX' && enabledMethods.trx) ||
    (m.id === 'INR' && enabledMethods.inr)
  );

  const selectedMethod = METHODS.find(m => m.id === method)!;
  const numAmount = parseFloat(amount) || 0;
  const tdsAmount = numAmount * (tdsPercent / 100);
  const netAmount = numAmount - tdsAmount;
  const isValid = numAmount >= selectedMethod.min && numAmount <= balance && walletAddress.trim().length > 5;

  // Convert net USD to crypto/INR based on admin prices
  const getReceiveAmount = () => {
    if (method === 'USDT') return `${netAmount.toFixed(2)} USDT`;
    if (method === 'TRX') return `${(netAmount / (trxPrice / usdtPrice)).toFixed(2)} TRX`;
    if (method === 'INR') return `₹${(netAmount * usdtPrice).toFixed(2)}`;
    return '';
  };

  const handleSubmit = async () => {
    if (!requireAuth()) return;
    if (isDemo || !isValid || !userId) return;
    
    setSubmitting(true);
    
    const { error } = await supabase.from('transactions').insert({
      user_id: userId,
      type: 'withdrawal',
      amount: numAmount,
      method: method,
      reference_id: '',
      wallet_address: walletAddress.trim(),
      status: 'pending',
      credits_amount: numAmount,
    });

    setSubmitting(false);

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return;
    }

    // Send TG notification
    sendNotification(
      'withdrawal',
      userEmail,
      userName,
      `Amount: $${numAmount.toFixed(2)} | TDS (${tdsPercent}%): $${tdsAmount.toFixed(2)} | Net: $${netAmount.toFixed(2)} | Method: ${method} | Address: ${walletAddress}`
    );

    toast({ title: 'Withdrawal Requested', description: 'Your request is pending admin approval.' });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="glass-card rounded-2xl p-8 max-w-md w-full text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-primary/15 flex items-center justify-center mx-auto">
            <Wallet size={28} className="text-primary" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Withdrawal Requested</h2>
          <p className="text-sm text-muted-foreground">
            Your withdrawal of <span className="font-bold text-foreground">${numAmount.toFixed(2)}</span> via {selectedMethod.label} has been submitted. It will be processed within 24 hours.
          </p>
          <button
            onClick={() => navigate('/')}
            className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-bold text-sm glow-green hover:brightness-110 transition-all"
          >
            Back to Trading
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6">
      <div className="max-w-lg mx-auto space-y-5">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/')} className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-all">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-lg font-bold text-foreground">Withdraw Funds</h1>
            <p className="text-xs text-muted-foreground">Available: <span className="font-mono font-bold text-foreground">${balance.toFixed(2)}</span></p>
          </div>
        </div>

        {isDemo && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-trading-gold/10 border border-trading-gold/20">
            <AlertCircle size={16} className="text-trading-gold shrink-0" />
            <span className="text-xs text-trading-gold font-semibold">Switch to LIVE account to withdraw real funds</span>
          </div>
        )}

        <div className="space-y-2">
          <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em]">Withdrawal Method</label>
          <div className={`grid grid-cols-${availableMethods.length} gap-2`}>
            {availableMethods.map(m => (
              <button key={m.id} onClick={() => setMethod(m.id)}
                className={`py-3 rounded-xl text-center transition-all ${
                  method === m.id ? 'bg-primary/15 border-2 border-primary/40 text-primary' : 'bg-secondary border-2 border-transparent text-muted-foreground hover:text-foreground'
                }`}>
                <div className="text-lg mb-0.5">{m.icon}</div>
                <div className="text-[10px] font-bold">{m.id}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em]">
            Amount <span className="text-muted-foreground/50">(Min: ${selectedMethod.min})</span>
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-mono text-lg">$</span>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00"
              className="w-full h-14 bg-secondary border border-border rounded-xl text-foreground font-mono font-bold text-xl pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/30 transition-all" />
          </div>
          {numAmount > balance && <p className="text-[10px] text-trading-red font-semibold">Insufficient balance</p>}
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em]">
            {method === 'INR' ? 'UPI ID / Bank Details' : 'Wallet Address'}
          </label>
          <input type="text" value={walletAddress} onChange={e => setWalletAddress(e.target.value)}
            placeholder={method === 'INR' ? 'yourname@upi' : 'Enter wallet address'}
            className="w-full h-12 bg-secondary border border-border rounded-xl text-foreground font-mono text-sm px-4 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/30 transition-all" />
        </div>

        {/* TDS Breakdown */}
        {numAmount > 0 && (
          <div className="glass-card rounded-xl p-4 space-y-2 animate-fade-in">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Withdrawal Amount</span>
              <span className="font-mono font-bold text-foreground">${numAmount.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-trading-red font-semibold">TDS ({tdsPercent}%)</span>
              <span className="font-mono font-bold text-trading-red">- ${tdsAmount.toFixed(2)}</span>
            </div>
            <div className="border-t border-border pt-2 space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground font-semibold">Net (USD)</span>
                <span className="font-mono font-bold text-foreground">${netAmount.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-trading-green font-semibold">You Receive</span>
                <span className="font-mono font-bold text-trading-green text-base">{getReceiveAmount()}</span>
              </div>
              <div className="text-[10px] text-muted-foreground text-right">
                Rate: {method === 'USDT' ? `1 USDT = ₹${usdtPrice}` : method === 'TRX' ? `1 TRX = ₹${trxPrice}` : `1 USD = ₹${usdtPrice}`}
              </div>
            </div>
          </div>
        )}

        <button onClick={handleSubmit} disabled={!isValid || isDemo || submitting}
          className="w-full py-4 rounded-xl bg-primary text-primary-foreground font-bold text-sm glow-green hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none">
          {submitting ? 'Submitting...' : 'Request Withdrawal'}
        </button>

        <p className="text-[10px] text-muted-foreground text-center">
          Withdrawals are processed within 24 hours. Minimum withdrawal: ${selectedMethod.min}
        </p>
      </div>
    </div>
  );
}
