import { CreditCard, Copy, Check, ArrowDownToLine, ArrowUpFromLine, IndianRupee, Coins, Zap, Building2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useCryptoRates } from '@/hooks/usePriceGenerator';
import { supabase } from '@/integrations/supabase/client';

type DepositMethod = 'inr' | 'usdt' | 'trx';

interface DepositPageProps {
  requireAuth?: () => boolean;
  onDeposit?: (txn: { type: 'deposit' | 'withdrawal'; amount: number; method: 'INR' | 'USDT' | 'TRX'; referenceId: string; status: 'pending'; creditsAmount: number; walletAddress?: string }, userName?: string, userEmail?: string) => void;
  userId?: string;
  userName?: string;
  userEmail?: string;
}

export default function DepositPage({ requireAuth, onDeposit, userId, userName, userEmail }: DepositPageProps) {
  const [tab, setTab] = useState<'deposit' | 'withdraw'>('deposit');
  const [method, setMethod] = useState<DepositMethod>('inr');
  const [amount, setAmount] = useState('');
  const [txnId, setTxnId] = useState('');
  const [copied, setCopied] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [withdrawAddress, setWithdrawAddress] = useState('');
  const [withdrawMethod, setWithdrawMethod] = useState<'usdt' | 'trx'>('usdt');
  const { rates, inrRate } = useCryptoRates();

  const [settings, setSettings] = useState({
    upi_id: 'trading@ybl',
    upi_qr_url: '',
    usdt_address: 'TXrQ3aKNfBh7zWRvME5a9Vdc3jMBgRCvS7',
    usdt_network: 'TRC20',
    trx_address: 'TRx7NwK4bJ2FgKLm8Vdc3jMBgRCvS7qP',
    bank_name: '',
    bank_account_number: '',
    bank_ifsc: '',
    bank_holder_name: '',
    usdt_price: 93.5,
    trx_price: 0.27,
    deposit_upi_enabled: true,
    deposit_bank_enabled: true,
    deposit_usdt_enabled: true,
    deposit_trx_enabled: true,
    withdraw_usdt_enabled: true,
    withdraw_trx_enabled: true,
    withdraw_inr_enabled: true,
  });

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await (supabase as any).from('admin_settings').select('*').eq('id', 1).single();
      if (data) setSettings(prev => ({ ...prev, ...data }));
    };
    fetchSettings();
  }, []);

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
    }, userName, userEmail);
    setSubmitted(true);
    setTimeout(() => { setSubmitted(false); setAmount(''); setTxnId(''); }, 3000);
  };

  const usdtPriceInr = settings.usdt_price || 93.5;
  const trxPriceInr = settings.trx_price || 0.27;

  // INR → USD credits: INR / USDT price (since 1 USDT ≈ 1 USD)
  const inrToCredits = amount ? (parseFloat(amount) / usdtPriceInr).toFixed(2) : '0.00';
  
  const cryptoToCredits = (amt: string, crypto: string) => {
    const val = parseFloat(amt);
    if (!val) return '0.00';
    if (crypto === 'usdt') return val.toFixed(2); // 1 USDT = 1 USD
    if (crypto === 'trx') return ((val * trxPriceInr) / usdtPriceInr).toFixed(2); // TRX → INR → USD
    return '0.00';
  };

  // For withdrawal: USD → crypto amount
  const usdToCrypto = (usdAmt: number, crypto: string) => {
    if (crypto === 'usdt') return usdAmt.toFixed(2) + ' USDT';
    return (usdAmt / (trxPriceInr / usdtPriceInr)).toFixed(2) + ' TRX';
  };

  const allDepositMethods = [
    { id: 'inr' as const, label: 'INR (UPI)', icon: IndianRupee, enabled: settings.deposit_upi_enabled },
    { id: 'usdt' as const, label: 'USDT', icon: Coins, enabled: settings.deposit_usdt_enabled },
    { id: 'trx' as const, label: 'TRX', icon: Zap, enabled: settings.deposit_trx_enabled },
  ];
  const depositMethods = allDepositMethods.filter(m => m.enabled);

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <CreditCard size={24} className="text-primary" />
          <h1 className="text-xl font-extrabold text-foreground">Funds</h1>
        </div>

        <div className="flex gap-2 mb-6">
          <button onClick={() => setTab('deposit')}
            className={`flex-1 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
              tab === 'deposit' ? 'gradient-green-btn text-primary-foreground glow-green' : 'bg-secondary text-muted-foreground'
            }`}>
            <ArrowDownToLine size={16} /> Deposit
          </button>
          <button onClick={() => setTab('withdraw')}
            className={`flex-1 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
              tab === 'withdraw' ? 'gradient-red-btn text-destructive-foreground glow-red' : 'bg-secondary text-muted-foreground'
            }`}>
            <ArrowUpFromLine size={16} /> Withdraw
          </button>
        </div>

        {tab === 'deposit' ? (
          <div className="space-y-4">
            <div className="flex gap-2">
              {depositMethods.map(m => (
                <button key={m.id} onClick={() => setMethod(m.id)}
                  className={`flex-1 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    method === m.id ? 'bg-primary/15 text-primary border border-primary/25' : 'bg-secondary text-muted-foreground hover:text-foreground'
                  }`}>
                  <m.icon size={14} /> {m.label}
                </button>
              ))}
            </div>

            <div className="glass-card rounded-xl p-5 space-y-4">
              {method === 'inr' && (
                <div className="text-center">
                  <div className="w-44 h-44 mx-auto bg-foreground/5 rounded-xl flex items-center justify-center mb-3 border border-border">
                    {settings.upi_qr_url ? (
                      <img src={settings.upi_qr_url} alt="UPI QR" className="w-full h-full object-contain rounded-xl" />
                    ) : (
                      <div className="text-center">
                        <IndianRupee size={32} className="mx-auto text-muted-foreground/40 mb-1" />
                        <span className="text-[10px] text-muted-foreground">Scan to Pay</span>
                      </div>
                    )}
                  </div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">UPI ID</p>
                  <div className="flex items-center justify-center gap-2">
                    <span className="font-mono font-bold text-foreground text-sm">{settings.upi_id}</span>
                    <button onClick={() => handleCopy(settings.upi_id, 'upi')} className="text-primary hover:text-primary/80">
                      {copied === 'upi' ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                  
                  {settings.bank_name && settings.deposit_bank_enabled && (
                    <div className="mt-4 text-left glass-card rounded-lg p-3 space-y-1">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider flex items-center gap-1"><Building2 size={10} /> Bank Transfer</p>
                      <p className="text-xs text-foreground"><span className="text-muted-foreground">Bank:</span> {settings.bank_name}</p>
                      <div className="flex items-center gap-2">
                        <p className="text-xs text-foreground font-mono"><span className="text-muted-foreground">A/C:</span> {settings.bank_account_number}</p>
                        <button onClick={() => handleCopy(settings.bank_account_number, 'bank')} className="text-primary hover:text-primary/80">
                          {copied === 'bank' ? <Check size={12} /> : <Copy size={12} />}
                        </button>
                      </div>
                      <p className="text-xs text-foreground font-mono"><span className="text-muted-foreground">IFSC:</span> {settings.bank_ifsc}</p>
                      <p className="text-xs text-foreground"><span className="text-muted-foreground">Name:</span> {settings.bank_holder_name}</p>
                    </div>
                  )}
                </div>
              )}

              {method === 'usdt' && (
                <div className="text-center space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold">
                    <Coins size={12} /> USDT — {settings.usdt_network}
                  </div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Wallet Address</p>
                  <div className="bg-secondary rounded-lg px-3 py-3 flex items-center gap-2">
                    <span className="font-mono text-xs text-foreground truncate flex-1">{settings.usdt_address}</span>
                    <button onClick={() => handleCopy(settings.usdt_address, 'usdt')} className="text-primary hover:text-primary/80 shrink-0">
                      {copied === 'usdt' ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                  <p className="text-[10px] text-trading-red">⚠ Only send USDT on {settings.usdt_network} network</p>
                </div>
              )}

              {method === 'trx' && (
                <div className="text-center space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-trading-gold/10 text-trading-gold text-[10px] font-bold">
                    <Zap size={12} /> TRX — Tron Network
                  </div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">TRX Wallet Address</p>
                  <div className="bg-secondary rounded-lg px-3 py-3 flex items-center gap-2">
                    <span className="font-mono text-xs text-foreground truncate flex-1">{settings.trx_address}</span>
                    <button onClick={() => handleCopy(settings.trx_address, 'trx')} className="text-primary hover:text-primary/80 shrink-0">
                      {copied === 'trx' ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                  <p className="text-[10px] text-muted-foreground">Send only TRX on Tron network</p>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">
                  Amount {method === 'inr' ? '(₹ INR)' : method === 'usdt' ? '(USDT)' : '(TRX)'}
                </label>
                <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
                  placeholder={method === 'inr' ? 'Enter INR amount' : `Enter ${method.toUpperCase()} amount`}
                  className="w-full h-11 bg-secondary border border-border rounded-lg px-3 text-foreground font-mono placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50" />
              </div>

              {amount && parseFloat(amount) > 0 && (
                <div className="glass-card rounded-lg p-3 space-y-1.5 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground uppercase">Trading Credits</span>
                    <span className="font-mono font-bold text-trading-green text-sm">
                      ≈ ${method === 'inr' ? inrToCredits : cryptoToCredits(amount, method)} USD
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground uppercase">Rate Used</span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {method === 'inr' ? `1 USD = ₹${usdtPriceInr}` : method === 'usdt' ? `1 USDT = ₹${usdtPriceInr}` : `1 TRX = ₹${trxPriceInr}`}
                    </span>
                  </div>
                </div>
              )}

              <div>
                <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">
                  Transaction ID / {method === 'inr' ? 'UTR Number' : 'TX Hash'}
                </label>
                <input type="text" value={txnId} onChange={e => setTxnId(e.target.value)}
                  placeholder={method === 'inr' ? 'Paste UTR / Ref number' : 'Paste transaction hash'}
                  className="w-full h-11 bg-secondary border border-border rounded-lg px-3 text-foreground font-mono text-sm placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50" />
              </div>

              <button onClick={handleSubmit} disabled={!amount || !txnId}
                className="w-full h-12 rounded-xl gradient-green-btn text-primary-foreground font-bold text-sm glow-green hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                {submitted ? '✓ Submitted for Review' : 'Submit Deposit'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex gap-2">
              {settings.withdraw_usdt_enabled && (
                <button onClick={() => setWithdrawMethod('usdt')}
                  className={`flex-1 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    withdrawMethod === 'usdt' ? 'bg-primary/15 text-primary border border-primary/25' : 'bg-secondary text-muted-foreground'
                  }`}>
                  <Coins size={14} /> USDT (TRC20)
                </button>
              )}
              {settings.withdraw_trx_enabled && (
                <button onClick={() => setWithdrawMethod('trx')}
                  className={`flex-1 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    withdrawMethod === 'trx' ? 'bg-primary/15 text-primary border border-primary/25' : 'bg-secondary text-muted-foreground'
                  }`}>
                  <Zap size={14} /> TRX
                </button>
              )}
            </div>

            <div className="glass-card rounded-xl p-5 space-y-3">
              <div>
                <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">Withdraw Amount (USD)</label>
                <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Enter amount in USD"
                  className="w-full h-11 bg-secondary border border-border rounded-lg px-3 text-foreground font-mono placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50" />
              </div>

              {amount && parseFloat(amount) > 0 && (
                <div className="glass-card rounded-lg p-3 space-y-1.5 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground uppercase">You Receive</span>
                    <span className="font-mono font-bold text-foreground text-sm">
                      ≈ {usdToCrypto(parseFloat(amount), withdrawMethod)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground uppercase">INR Value</span>
                    <span className="font-mono text-xs text-muted-foreground">
                      ≈ ₹{(parseFloat(amount) * usdtPriceInr).toFixed(2)}
                    </span>
                  </div>
                </div>
              )}

              <div>
                <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">
                  {withdrawMethod === 'usdt' ? 'USDT' : 'TRX'} Wallet Address
                </label>
                <input type="text" value={withdrawAddress} onChange={e => setWithdrawAddress(e.target.value)} placeholder="Your wallet address"
                  className="w-full h-11 bg-secondary border border-border rounded-lg px-3 text-foreground font-mono text-sm placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50" />
              </div>

              <button disabled={!amount || !withdrawAddress}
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
                  }, userName, userEmail);
                  setAmount(''); setWithdrawAddress('');
                }}
                className="w-full h-12 rounded-xl gradient-red-btn text-destructive-foreground font-bold text-sm glow-red hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                Request Withdrawal
              </button>
            </div>
            <p className="text-xs text-muted-foreground text-center">Withdrawals are processed within 24 hours</p>
          </div>
        )}

        <div className="mt-6 glass-card rounded-xl p-4">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-3 text-center font-semibold">Current Exchange Rates</p>
          <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-6">
            <div className="flex items-center justify-center gap-2 py-1.5 px-3 rounded-lg bg-secondary/50">
              <span className="text-xs text-muted-foreground">₮ USDT</span>
              <span className="text-sm font-bold font-mono text-foreground">₹{usdtPriceInr}</span>
            </div>
            <div className="flex items-center justify-center gap-2 py-1.5 px-3 rounded-lg bg-secondary/50">
              <span className="text-xs text-muted-foreground">◈ TRX</span>
              <span className="text-sm font-bold font-mono text-foreground">₹{trxPriceInr}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
