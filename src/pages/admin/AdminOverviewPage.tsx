import { Shield, DollarSign, TrendingUp, Users, Activity, Wifi } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export default function AdminOverviewPage() {
  const [stats, setStats] = useState({ totalUsers: 0, totalDeposits: 0, totalWithdrawals: 0, pendingDeposits: 0, pendingWithdrawals: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      const { count: userCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
      
      const { data: txns } = await (supabase as any).from('transactions').select('type, amount, status, credits_amount');
      
      const deposits = (txns || []).filter((t: any) => t.type === 'deposit');
      const withdrawals = (txns || []).filter((t: any) => t.type === 'withdrawal');
      
      setStats({
        totalUsers: userCount || 0,
        totalDeposits: deposits.filter((d: any) => d.status === 'approved').reduce((s: number, d: any) => s + Number(d.credits_amount), 0),
        totalWithdrawals: withdrawals.filter((w: any) => w.status === 'approved').reduce((s: number, w: any) => s + Number(w.credits_amount), 0),
        pendingDeposits: deposits.filter((d: any) => d.status === 'pending').length,
        pendingWithdrawals: withdrawals.filter((w: any) => w.status === 'pending').length,
      });
    };
    fetchStats();
  }, []);

  const platformProfit = stats.totalDeposits - stats.totalWithdrawals;

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Shield size={24} className="text-trading-gold" />
          <h1 className="text-xl font-extrabold text-foreground">Admin Overview</h1>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="glass-card rounded-xl p-4">
            <Users size={16} className="text-accent mb-2" />
            <p className="text-[9px] text-muted-foreground uppercase tracking-wider">Total Users</p>
            <p className="text-lg font-extrabold text-foreground">{stats.totalUsers}</p>
          </div>
          <div className="glass-card rounded-xl p-4">
            <DollarSign size={16} className="text-trading-green mb-2" />
            <p className="text-[9px] text-muted-foreground uppercase tracking-wider">Total Deposits</p>
            <p className="text-lg font-extrabold text-foreground font-mono">${stats.totalDeposits.toFixed(2)}</p>
          </div>
          <div className="glass-card rounded-xl p-4">
            <DollarSign size={16} className="text-trading-red mb-2" />
            <p className="text-[9px] text-muted-foreground uppercase tracking-wider">Total Withdrawals</p>
            <p className="text-lg font-extrabold text-foreground font-mono">${stats.totalWithdrawals.toFixed(2)}</p>
          </div>
          <div className="glass-card rounded-xl p-4">
            <TrendingUp size={16} className="text-trading-gold mb-2" />
            <p className="text-[9px] text-muted-foreground uppercase tracking-wider">Platform Profit</p>
            <p className={`text-lg font-extrabold font-mono ${platformProfit >= 0 ? 'text-trading-green' : 'text-trading-red'}`}>
              ${Math.abs(platformProfit).toFixed(2)}
            </p>
          </div>
        </div>

        {stats.pendingDeposits > 0 && (
          <div className="glass-card rounded-xl p-4 neon-border-green">
            <span className="text-sm font-bold text-foreground">{stats.pendingDeposits} Pending Deposits</span>
          </div>
        )}
        {stats.pendingWithdrawals > 0 && (
          <div className="glass-card rounded-xl p-4 neon-border-red">
            <span className="text-sm font-bold text-foreground">{stats.pendingWithdrawals} Pending Withdrawals</span>
          </div>
        )}
      </div>
    </div>
  );
}
