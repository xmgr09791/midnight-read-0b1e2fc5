import { useState } from 'react';
import { CheckCircle, XCircle, AlertCircle, ArrowDownToLine, ArrowUpFromLine, MessageSquare, User, Mail, Wallet, Hash, Clock } from 'lucide-react';
import type { DepositRequest } from '@/hooks/useFinancialState';

interface AdminDepositDeskProps {
  deposits: DepositRequest[];
  onApprove: (id: string) => void;
  onReject: (id: string, reason: string) => void;
  type?: 'deposit' | 'withdrawal';
}

export function AdminDepositDesk({ deposits, onApprove, onReject, type = 'deposit' }: AdminDepositDeskProps) {
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const REJECT_REASONS = type === 'deposit'
    ? ['Invalid UTR / Transaction ID', 'Amount mismatch', 'Duplicate transaction', 'Payment not received', 'Suspicious activity']
    : ['Insufficient balance', 'Invalid wallet address', 'Suspicious activity', 'KYC not verified', 'Duplicate request'];

  const handleReject = (id: string) => {
    if (!rejectReason.trim()) return;
    onReject(id, rejectReason.trim());
    setRejectingId(null);
    setRejectReason('');
  };

  const pending = deposits.filter(d => d.status === 'pending');
  const processed = deposits.filter(d => d.status !== 'pending');

  const isDeposit = type === 'deposit';
  const accentColor = isDeposit ? 'trading-green' : 'trading-red';
  const Icon = isDeposit ? ArrowDownToLine : ArrowUpFromLine;

  return (
    <div className="space-y-4">
      <h3 className="font-bold text-foreground flex items-center gap-2">
        <Icon size={16} className={`text-${accentColor}`} />
        {isDeposit ? 'Deposit' : 'Withdrawal'} Requests
        {pending.length > 0 && (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-trading-gold/15 text-trading-gold animate-pulse">
            {pending.length} pending
          </span>
        )}
      </h3>

      {/* Pending */}
      {pending.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground text-xs">
          No pending {isDeposit ? 'deposits' : 'withdrawals'}
        </div>
      ) : (
        pending.map(dep => (
          <div key={dep.id} className={`glass-card rounded-xl p-4 border ${isDeposit ? 'border-trading-green/20' : 'border-trading-red/20'}`}>
            {/* Header: User info + Amount */}
            <div className="flex items-start justify-between mb-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDeposit ? 'bg-trading-green/10' : 'bg-trading-red/10'}`}>
                    <User size={14} className={`text-${accentColor}`} />
                  </div>
                  <div>
                    <span className="font-bold text-sm text-foreground">{dep.userName}</span>
                    {dep.userEmail && (
                      <div className="flex items-center gap-1 text-[9px] text-muted-foreground">
                        <Mail size={8} /> {dep.userEmail}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className={`font-mono font-bold text-lg ${isDeposit ? 'text-trading-green' : 'text-trading-red'}`}>
                  {isDeposit ? '+' : '-'}${dep.creditsAmount.toFixed(2)}
                </div>
                <div className="text-[9px] text-muted-foreground">
                  {dep.method === 'INR' ? `₹${dep.amount}` : `${dep.amount} ${dep.method}`}
                </div>
              </div>
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-2 mb-3 bg-secondary/50 rounded-lg p-2.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] text-muted-foreground uppercase">Method:</span>
                <span className="text-[10px] font-bold text-foreground px-1.5 py-0.5 rounded bg-primary/10">{dep.method}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock size={9} className="text-muted-foreground" />
                <span className="text-[9px] text-muted-foreground">{dep.date}</span>
              </div>
              {dep.referenceId && (
                <div className="col-span-2 flex items-center gap-1.5">
                  <Hash size={9} className="text-muted-foreground" />
                  <span className="text-[9px] text-muted-foreground">Ref:</span>
                  <span className="font-mono text-[10px] text-foreground break-all">{dep.referenceId}</span>
                </div>
              )}
              {dep.walletAddress && (
                <div className="col-span-2 flex items-center gap-1.5">
                  <Wallet size={9} className="text-muted-foreground" />
                  <span className="text-[9px] text-muted-foreground">Wallet:</span>
                  <span className="font-mono text-[10px] text-foreground break-all">{dep.walletAddress}</span>
                </div>
              )}
              <div className="col-span-2 flex items-center gap-1.5">
                <span className="text-[9px] text-muted-foreground">User ID:</span>
                <span className="font-mono text-[9px] text-muted-foreground/70 break-all">{dep.userId}</span>
              </div>
            </div>

            {/* Reject reason form */}
            {rejectingId === dep.id ? (
              <div className="space-y-2 bg-trading-red/5 border border-trading-red/15 rounded-lg p-3">
                <p className="text-[10px] font-bold text-trading-red flex items-center gap-1">
                  <MessageSquare size={10} /> Rejection Reason
                </p>
                <div className="flex flex-wrap gap-1">
                  {REJECT_REASONS.map(r => (
                    <button key={r} onClick={() => setRejectReason(r)}
                      className={`text-[9px] px-2 py-1 rounded-md transition-all ${
                        rejectReason === r
                          ? 'bg-trading-red/15 text-trading-red border border-trading-red/25'
                          : 'bg-secondary text-muted-foreground hover:text-foreground'
                      }`}>
                      {r}
                    </button>
                  ))}
                </div>
                <input value={rejectReason} onChange={e => setRejectReason(e.target.value)}
                  placeholder="Or type custom reason..."
                  className="w-full h-8 bg-secondary border border-border rounded-lg px-3 text-xs text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-trading-red/50" />
                <div className="flex gap-2">
                  <button onClick={() => handleReject(dep.id)} disabled={!rejectReason.trim()}
                    className="flex-1 py-2 rounded-lg bg-trading-red/15 text-trading-red text-xs font-bold hover:bg-trading-red/25 transition-all disabled:opacity-40">
                    Confirm Reject
                  </button>
                  <button onClick={() => { setRejectingId(null); setRejectReason(''); }}
                    className="px-4 py-2 rounded-lg bg-secondary text-muted-foreground text-xs font-bold hover:text-foreground">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                <button onClick={() => onApprove(dep.id)}
                  className="flex-1 py-2.5 rounded-lg bg-trading-green/15 text-trading-green text-xs font-bold hover:bg-trading-green/25 transition-all active:scale-95 flex items-center justify-center gap-1.5">
                  <CheckCircle size={13} /> Approve
                </button>
                <button onClick={() => setRejectingId(dep.id)}
                  className="flex-1 py-2.5 rounded-lg bg-trading-red/15 text-trading-red text-xs font-bold hover:bg-trading-red/25 transition-all active:scale-95 flex items-center justify-center gap-1.5">
                  <XCircle size={13} /> Reject
                </button>
              </div>
            )}
          </div>
        ))
      )}

      {/* Processed */}
      {processed.length > 0 && (
        <>
          <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mt-6">Processed</h4>
          {processed.map(dep => (
            <div key={dep.id} className="glass-card rounded-xl p-3 opacity-60">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-foreground">{dep.userName}</span>
                  <span className="text-[9px] font-mono text-muted-foreground">{dep.method}</span>
                  <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded ${
                    dep.status === 'approved' ? 'bg-trading-green/10 text-trading-green' : 'bg-trading-red/10 text-trading-red'
                  }`}>
                    {dep.status === 'approved' ? <CheckCircle size={9} /> : <XCircle size={9} />}
                    {dep.status.toUpperCase()}
                  </span>
                </div>
                <span className="font-mono text-xs text-foreground">${dep.creditsAmount.toFixed(2)}</span>
              </div>
              {dep.walletAddress && (
                <div className="text-[9px] text-muted-foreground mt-1 font-mono">Wallet: {dep.walletAddress}</div>
              )}
              {dep.rejectReason && (
                <div className="text-[9px] text-trading-red mt-1">Reason: {dep.rejectReason}</div>
              )}
            </div>
          ))}
        </>
      )}
    </div>
  );
}
