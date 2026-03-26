import { useState } from 'react';
import { Clock, ArrowDownToLine, ArrowUpFromLine, CheckCircle, XCircle, AlertCircle, Filter } from 'lucide-react';
import type { Transaction } from '@/hooks/useFinancialState';

interface TransactionHistoryProps {
  transactions: Transaction[];
}

type TabFilter = 'all' | 'deposits' | 'withdrawals';

const STATUS_CONFIG = {
  pending: { label: 'Pending', icon: AlertCircle, color: 'text-trading-gold', bg: 'bg-trading-gold/10', dot: '🟡' },
  approved: { label: 'Approved', icon: CheckCircle, color: 'text-trading-green', bg: 'bg-trading-green/10', dot: '🟢' },
  rejected: { label: 'Rejected', icon: XCircle, color: 'text-trading-red', bg: 'bg-trading-red/10', dot: '🔴' },
};

export default function TransactionHistory({ transactions }: TransactionHistoryProps) {
  const [tab, setTab] = useState<TabFilter>('all');

  const filtered = transactions.filter(t => {
    if (tab === 'deposits') return t.type === 'deposit';
    if (tab === 'withdrawals') return t.type === 'withdrawal';
    return true;
  });

  const tabs: { id: TabFilter; label: string; icon: typeof Clock }[] = [
    { id: 'all', label: 'All', icon: Filter },
    { id: 'deposits', label: 'Deposits', icon: ArrowDownToLine },
    { id: 'withdrawals', label: 'Withdrawals', icon: ArrowUpFromLine },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Clock size={24} className="text-accent" />
          <h1 className="text-xl font-extrabold text-foreground">Transaction History</h1>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-5">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                tab === t.id
                  ? 'bg-primary/15 text-primary border border-primary/25'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              <t.icon size={13} />
              {t.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <Clock size={48} className="mx-auto text-muted-foreground/30 mb-4" />
            <p className="text-muted-foreground font-medium">No transactions yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(txn => {
              const status = STATUS_CONFIG[txn.status];
              const StatusIcon = status.icon;
              return (
                <div key={txn.id} className="glass-card rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      txn.type === 'deposit' ? 'bg-trading-green/10' : 'bg-trading-red/10'
                    }`}>
                      {txn.type === 'deposit'
                        ? <ArrowDownToLine size={18} className="text-trading-green" />
                        : <ArrowUpFromLine size={18} className="text-trading-red" />
                      }
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-foreground capitalize">{txn.type}</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground font-mono">{txn.method}</span>
                        <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded ${status.bg} ${status.color}`}>
                          <StatusIcon size={9} />
                          {status.label}
                        </span>
                      </div>
                      <div className="text-[10px] text-muted-foreground mt-0.5">
                        {txn.date}
                        {txn.referenceId && <span className="ml-2 font-mono">Ref: {txn.referenceId}</span>}
                      </div>
                      {txn.status === 'rejected' && txn.rejectReason && (
                        <div className="mt-1.5 text-[10px] text-trading-red bg-trading-red/5 rounded-md px-2 py-1 flex items-start gap-1">
                          <XCircle size={10} className="mt-0.5 shrink-0" />
                          <span>{txn.rejectReason}</span>
                        </div>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <div className={`font-mono font-bold text-sm ${
                        txn.type === 'deposit' ? 'text-trading-green' : 'text-trading-red'
                      }`}>
                        {txn.type === 'deposit' ? '+' : '-'}${txn.creditsAmount.toFixed(2)}
                      </div>
                      {txn.method !== 'USDT' && (
                        <div className="text-[9px] text-muted-foreground font-mono">
                          {txn.method === 'INR' ? `₹${txn.amount}` : `${txn.amount} ${txn.method}`}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
