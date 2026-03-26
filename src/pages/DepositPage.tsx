import { CreditCard, Copy, Check, ArrowDownToLine, ArrowUpFromLine, IndianRupee, Coins, Zap } from 'lucide-react';
import { useState } from 'react';
import { useCryptoRates } from '@/hooks/usePriceGenerator';

// Admin-editable settings (in a real app these would be in DB)
const DEFAULT_ADMIN_SETTINGS = {
  upiId: 'trading@ybl',
  upiQrUrl: '',
  usdtAddress: 'TXrQ3aKNfBh7zWRvME5a9Vdc3jMBgRCvS7',
  usdtNetwork: 'TRC20',
  trxAddress: 'TRx7NwK4bJ2FgKLm8Vdc3jMBgRCvS7qP',
};

type DepositMethod = 'inr' | 'usdt' | 'trx';

interface DepositPageProps {
  requireAuth?: () => boolean;
  onDeposit?: (txn: { type: 'deposit' | 'withdrawal'; amount: number; method: 'INR' | 'USDT' | 'TRX'; referenceId: string; status: 'pending'; creditsAmount: number; walletAddress?: string }) => void;
  userId?: string;
}

export default function DepositPage({ requireAuth, onDeposit, userId }: DepositPageProps) {
  const [tab, setTab] = useState<'deposit' | 'withdraw'>('deposit');
  const [method, setMethod] = useState<DepositMethod>('inr');
  const [amount, setAmount] = useState('');
  const [txnId, setTxnId] = useState('');
  const [copied, setCopied] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [withdrawAddress, setWithdrawAddress] = useState('');
  const [withdrawMethod, setWithdrawMethod] = useState<'usdt' | 'trx'>('usdt');
  const { rates, inrRate } = useCryptoRates();

  const settings = DEFAULT_ADMIN_SETTINGS;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleSubmit = () => {
    if (!amount || !txnId) return;
    if (requireAuth && !requireAuth()) return;
    const credits = method === 'inr' ? parseFloat(inrToCredits) : parseFloat(cryptoToCredits(amount, method));
    onDeposit?.({
      type: 'deposit',
      amount: parseFloat(amount),
      method: method.toUpperCase() as 'INR' | 'USDT' | 'TRX',
      referenceId: txnId,
      status: 'pending',
      creditsAmount: credits,
    });
    setSubmitted(true);
    setTimeout(() => { setSubmitted(false); setAmount(''); setTxnId(''); }, 3000);
  };

  // Convert INR to trading credits (USD)
  const inrToCredits = amount ? (parseFloat(amount) / inrRate).toFixed(2) : '0.00';
  // Convert crypto amount to credits
  const cryptoToCredits = (amt: string, crypto: string) => {
    const val = parseFloat(amt);
    if (!val) return '0.00';
    if (crypto === 'usdt') return val.toFixed(2);
    if (crypto === 'trx') return (val * rates.TRX).toFixed(2);
    return '0.00';
  };

  const depositMethods = [
    { id: 'inr' as const, label: 'INR (UPI)', icon: IndianRupee },
    { id: 'usdt' as const, label: 'USDT', icon: Coins },
    { id: 'trx' as const, label: 'TRX', icon: Zap },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <CreditCard size={24} className="text-primary" />
          <h1 className="text-xl font-extrabold text-foreground">Funds</h1>
        </div>

        {/* Tab toggle */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setTab('deposit')}
            className={`flex-1 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
              tab === 'deposit' ? 'gradient-green-btn text-primary-foreground glow-green' : 'bg-secondary text-muted-foreground'
            }`}
          >
            <ArrowDownToLine size={16} /> Deposit
          </button>
          <button
            onClick={() => setTab('withdraw')}
            className={`flex-1 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
              tab === 'withdraw' ? 'gradient-red-btn text-destructive-foreground glow-red' : 'bg-secondary text-muted-foreground'
            }`}
          >
            <ArrowUpFromLine size={16} /> Withdraw
          </button>
        </div>

        {tab === 'deposit' ? (
          <div className="space-y-4">
            {/* Method toggle */}
            <div className="flex gap-2">
              {depositMethods.map(m => (
                <button
                  key={m.id}
                  onClick={() => setMethod(m.id)}
                  className={`flex-1 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    method === m.id ? 'bg-primary/15 text-primary border border-primary/25' : 'bg-secondary text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <m.icon size={14} />
                  {m.label}
                </button>
              ))}
            </div>

            {/* Payment Info */}
            <div className="glass-card rounded-xl p-5 space-y-4">
              {method === 'inr' && (
                <div className="text-center">
                  <div className="w-44 h-44 mx-auto bg-foreground/5 rounded-xl flex items-center justify-center mb-3 border border-border">
                    {settings.upiQrUrl ? (
                      <img src={settings.upiQrUrl} alt="UPI QR" className="w-full h-full object-contain rounded-xl" />
                    ) : (
                      <div className="text-center">
                        <IndianRupee size={32} className="mx-auto text-muted-foreground/40 mb-1" />
                        <span className="text-[10px] text-muted-foreground">Scan to Pay</span>
                      </div>
                    )}
                  </div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">UPI ID</p>
                  <div className="flex items-center justify-center gap-2">
                    <span className="font-mono font-bold text-foreground text-sm">{settings.upiId}</span>
                    <button onClick={() => handleCopy(settings.upiId, 'upi')} className="text-primary hover:text-primary/80">
                      {copied === 'upi' ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
              )}

              {method === 'usdt' && (
                <div className="text-center space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold">
                    <Coins size={12} /> USDT — {settings.usdtNetwork}
                  </div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Wallet Address</p>
                  <div className="bg-secondary rounded-lg px-3 py-3 flex items-center gap-2">
                    <span className="font-mono text-xs text-foreground truncate flex-1">{settings.usdtAddress}</span>
                    <button onClick={() => handleCopy(settings.usdtAddress, 'usdt')} className="text-primary hover:text-primary/80 shrink-0">
                      {copied === 'usdt' ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                  <p className="text-[10px] text-trading-red">⚠ Only send USDT on {settings.usdtNetwork} network</p>
                </div>
              )}

              {method === 'trx' && (
                <div className="text-center space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-trading-gold/10 text-trading-gold text-[10px] font-bold">
                    <Zap size={12} /> TRX — Tron Network
                  </div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">TRX Wallet Address</p>
                  <div className="bg-secondary rounded-lg px-3 py-3 flex items-center gap-2">
                    <span className="font-mono text-xs text-foreground truncate flex-1">{settings.trxAddress}</span>
                    <button onClick={() => handleCopy(settings.trxAddress, 'trx')} className="text-primary hover:text-primary/80 shrink-0">
                      {copied === 'trx' ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                  <p className="text-[10px] text-muted-foreground">Send only TRX on Tron network</p>
                </div>
              )}
            </div>

            {/* Amount & auto-conversion */}
            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">
                  Amount {method === 'inr' ? '(₹ INR)' : method === 'usdt' ? '(USDT)' : '(TRX)'}
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder={method === 'inr' ? 'Enter INR amount' : `Enter ${method.toUpperCase()} amount`}
                  className="w-full h-11 bg-secondary border border-border rounded-lg px-3 text-foreground font-mono placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50"
                />
              </div>

              {/* Auto conversion display */}
              {amount && parseFloat(amount) > 0 && (
                <div className="glass-card rounded-lg p-3 flex items-center justify-between animate-fade-in">
                  <span className="text-[10px] text-muted-foreground uppercase">Trading Credits</span>
                  <span className="font-mono font-bold text-trading-green text-sm">
                    ≈ ${method === 'inr' ? inrToCredits : cryptoToCredits(amount, method)} USD
                  </span>
                </div>
              )}

              <div>
                <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">
                  Transaction ID / {method === 'inr' ? 'UTR Number' : 'TX Hash'}
                </label>
                <input
                  type="text"
                  value={txnId}
                  onChange={e => setTxnId(e.target.value)}
                  placeholder={method === 'inr' ? 'Paste UTR / Ref number' : 'Paste transaction hash'}
                  className="w-full h-11 bg-secondary border border-border rounded-lg px-3 text-foreground font-mono text-sm placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50"
                />
              </div>

              <button
                onClick={handleSubmit}
                disabled={!amount || !txnId}
                className="w-full h-12 rounded-xl gradient-green-btn text-primary-foreground font-bold text-sm glow-green hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {submitted ? '✓ Submitted for Review' : 'Submit Deposit'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Withdraw method */}
            <div className="flex gap-2">
              <button
                onClick={() => setWithdrawMethod('usdt')}
                className={`flex-1 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  withdrawMethod === 'usdt' ? 'bg-primary/15 text-primary border border-primary/25' : 'bg-secondary text-muted-foreground'
                }`}
              >
                <Coins size={14} /> USDT (TRC20)
              </button>
              <button
                onClick={() => setWithdrawMethod('trx')}
                className={`flex-1 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  withdrawMethod === 'trx' ? 'bg-primary/15 text-primary border border-primary/25' : 'bg-secondary text-muted-foreground'
                }`}
              >
                <Zap size={14} /> TRX
              </button>
            </div>

            <div className="glass-card rounded-xl p-5 space-y-3">
              <div>
                <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">Withdraw Amount (USD)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="Enter amount in USD"
                  className="w-full h-11 bg-secondary border border-border rounded-lg px-3 text-foreground font-mono placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50"
                />
              </div>

              {amount && parseFloat(amount) > 0 && (
                <div className="glass-card rounded-lg p-3 flex items-center justify-between animate-fade-in">
                  <span className="text-[10px] text-muted-foreground uppercase">You Receive</span>
                  <span className="font-mono font-bold text-foreground text-sm">
                    ≈ {withdrawMethod === 'usdt' ? parseFloat(amount).toFixed(2) + ' USDT' : (parseFloat(amount) / rates.TRX).toFixed(2) + ' TRX'}
                  </span>
                </div>
              )}

              <div>
                <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">
                  {withdrawMethod === 'usdt' ? 'USDT' : 'TRX'} Wallet Address
                </label>
                <input
                  type="text"
                  value={withdrawAddress}
                  onChange={e => setWithdrawAddress(e.target.value)}
                  placeholder="Your wallet address"
                  className="w-full h-11 bg-secondary border border-border rounded-lg px-3 text-foreground font-mono text-sm placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50"
                />
              </div>

              <button
                disabled={!amount || !withdrawAddress}
                onClick={() => {
                  if (!amount || !withdrawAddress) return;
                  if (requireAuth && !requireAuth()) return;
                  onDeposit?.({
                    type: 'withdrawal',
                    amount: parseFloat(amount),
                    method: withdrawMethod.toUpperCase() as 'USDT' | 'TRX',
                    referenceId: '',
                    status: 'pending',
                    creditsAmount: parseFloat(amount),
                    walletAddress: withdrawAddress,
                  });
                  setAmount(''); setWithdrawAddress('');
                }}
                className="w-full h-12 rounded-xl gradient-red-btn text-destructive-foreground font-bold text-sm glow-red hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Request Withdrawal
              </button>
            </div>
            <p className="text-xs text-muted-foreground text-center">Withdrawals are processed within 24 hours</p>
          </div>
        )}

        {/* Live rates footer */}
        <div className="mt-6 glass-card rounded-xl p-3">
          <p className="text-[9px] text-muted-foreground uppercase tracking-wider mb-2 text-center">Live Market Rates</p>
          <div className="flex justify-center gap-4 text-[11px] font-mono">
            <span className="text-muted-foreground">1 USD = <span className="text-foreground font-semibold">₹{inrRate}</span></span>
            <span className="text-muted-foreground">TRX = <span className="text-foreground font-semibold">${rates.TRX.toFixed(4)}</span></span>
          </div>
        </div>
      </div>
    </div>
  );
}
