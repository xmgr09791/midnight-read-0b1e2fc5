import { useState } from 'react';
import { CheckCircle, XCircle, AlertCircle, ArrowDownToLine, MessageSquare } from 'lucide-react';
import type { DepositRequest } from '@/hooks/useFinancialState';

interface AdminDepositDeskProps {
  deposits: DepositRequest[];
  onApprove: (id: string) => void;
  onReject: (id: string, reason: string) => void;
}

export function AdminDepositDesk({ deposits, onApprove, onReject }: AdminDepositDeskProps) {
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const REJECT_REASONS = [
    'Invalid UTR / Transaction ID',
    'Amount mismatch',
    'Duplicate transaction',
    'Payment not received',
    'Suspicious activity',
  ];

  const handleReject = (id: string) => {
    if (!rejectReason.trim()) return;
    onReject(id, rejectReason.trim());
    setRejectingId(null);
    setRejectReason('');
  };

  const pending = deposits.filter(d => d.status === 'pending');
  const processed = deposits.filter(d => d.status !== 'pending');

  return (
    <div className="space-y-4">
      <h3 className="font-bold text-foreground flex items-center gap-2">
        <ArrowDownToLine size={16} className="text-trading-green" />
        Deposit Requests
        {pending.length > 0 && (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-trading-gold/15 text-trading-gold">
            {pending.length} pending
          </span>
        )}
      </h3>

      {/* Pending deposits */}
      {pending.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground text-xs">No pending deposits</div>
      ) : (
        pending.map(dep => (
          <div key={dep.id} className="glass-card rounded-xl p-4 neon-border-green">
            <div className="flex items-center justify-between mb-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-foreground">{dep.userName}</span>
                  <span className="text-[9px] font-mono text-muted-foreground">ID: {dep.userId}</span>
                </div>
                <div className="text-[10px] text-muted-foreground mt-0.5">{dep.date}</div>
              </div>
              <div className="text-right">
                <div className="font-mono font-bold text-foreground">${dep.creditsAmount.toFixed(2)}</div>
                <div className="text-[9px] text-muted-foreground">
                  {dep.method === 'INR' ? `₹${dep.amount}` : `${dep.amount} ${dep.method}`}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-3 text-[10px]">
              <span className="px-1.5 py-0.5 rounded bg-secondary text-muted-foreground font-mono">{dep.method}</span>
              <span className="font-mono text-foreground">Ref: {dep.referenceId}</span>
            </div>

            {rejectingId === dep.id ? (
              <div className="space-y-2 bg-secondary/50 rounded-lg p-3">
                <p className="text-[10px] font-bold text-trading-red flex items-center gap-1">
                  <MessageSquare size={10} /> Rejection Reason
                </p>
                {/* Quick reasons */}
                <div className="flex flex-wrap gap-1">
                  {REJECT_REASONS.map(r => (
                    <button
                      key={r}
                      onClick={() => setRejectReason(r)}
                      className={`text-[9px] px-2 py-1 rounded-md transition-all ${
                        rejectReason === r
                          ? 'bg-trading-red/15 text-trading-red border border-trading-red/25'
                          : 'bg-secondary text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
                <input
                  value={rejectReason}
                  onChange={e => setRejectReason(e.target.value)}
                  placeholder="Or type custom reason..."
                  className="w-full h-8 bg-secondary border border-border rounded-lg px-3 text-xs text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-trading-red/50"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => handleReject(dep.id)}
                    disabled={!rejectReason.trim()}
                    className="flex-1 py-2 rounded-lg bg-trading-red/15 text-trading-red text-xs font-bold hover:bg-trading-red/25 transition-all disabled:opacity-40"
                  >
                    Confirm Reject
                  </button>
                  <button
                    onClick={() => { setRejectingId(null); setRejectReason(''); }}
                    className="px-4 py-2 rounded-lg bg-secondary text-muted-foreground text-xs font-bold hover:text-foreground"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => onApprove(dep.id)}
                  className="flex-1 py-2.5 rounded-lg bg-trading-green/15 text-trading-green text-xs font-bold hover:bg-trading-green/25 transition-all active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <CheckCircle size={13} /> Approve
                </button>
                <button
                  onClick={() => setRejectingId(dep.id)}
                  className="flex-1 py-2.5 rounded-lg bg-trading-red/15 text-trading-red text-xs font-bold hover:bg-trading-red/25 transition-all active:scale-95 flex items-center justify-center gap-1.5"
                >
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
