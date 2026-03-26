import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface Transaction {
  id: string;
  type: 'deposit' | 'withdrawal';
  amount: number;
  method: 'INR' | 'USDT' | 'TRX';
  referenceId: string;
  walletAddress?: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectReason?: string;
  creditsAmount: number;
  date: string;
  userId: string;
  userName?: string;
}

export interface DepositRequest {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  method: 'INR' | 'USDT' | 'TRX';
  referenceId: string;
  creditsAmount: number;
  status: 'pending' | 'approved' | 'rejected';
  rejectReason?: string;
  date: string;
}

export function useFinancialState(userId?: string, isAdmin?: boolean) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [depositRequests, setDepositRequests] = useState<DepositRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch transactions
  const fetchTransactions = useCallback(async () => {
    if (!userId) return;

    let query = supabase
      .from('transactions')
      .select('*')
      .order('created_at', { ascending: false });

    if (!isAdmin) {
      query = query.eq('user_id', userId);
    }

    const { data, error } = await query;
    if (error) {
      console.error('Fetch transactions error:', error);
      return;
    }

    const mapped: Transaction[] = (data || []).map((t: any) => ({
      id: t.id,
      type: t.type as 'deposit' | 'withdrawal',
      amount: Number(t.amount),
      method: t.method as 'INR' | 'USDT' | 'TRX',
      referenceId: t.reference_id || '',
      walletAddress: t.wallet_address || '',
      status: t.status as 'pending' | 'approved' | 'rejected',
      rejectReason: t.reject_reason || undefined,
      creditsAmount: Number(t.credits_amount),
      date: new Date(t.created_at).toLocaleString(),
      userId: t.user_id,
    }));

    setTransactions(mapped);

    // For admin: build deposit requests with user names
    if (isAdmin) {
      const userIds = [...new Set(mapped.map(t => t.userId))];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, name')
        .in('id', userIds);

      const nameMap = new Map((profiles || []).map((p: any) => [p.id, p.name]));

      const requests: DepositRequest[] = mapped
        .filter(t => t.type === 'deposit')
        .map(t => ({
          id: t.id,
          userId: t.userId,
          userName: nameMap.get(t.userId) || 'Unknown',
          amount: t.amount,
          method: t.method,
          referenceId: t.referenceId,
          creditsAmount: t.creditsAmount,
          status: t.status,
          rejectReason: t.rejectReason,
          date: t.date,
        }));

      setDepositRequests(requests);
    }

    setLoading(false);
  }, [userId, isAdmin]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  // Real-time subscription
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel('transactions-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, () => {
        fetchTransactions();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [userId, fetchTransactions]);

  const addTransaction = useCallback(async (txn: { type: 'deposit' | 'withdrawal'; amount: number; method: 'INR' | 'USDT' | 'TRX'; referenceId: string; status: 'pending'; creditsAmount: number; walletAddress?: string }) => {
    if (!userId) return;

    const { error } = await supabase.from('transactions').insert({
      user_id: userId,
      type: txn.type,
      amount: txn.amount,
      method: txn.method,
      reference_id: txn.referenceId,
      wallet_address: txn.walletAddress || '',
      status: 'pending',
      credits_amount: txn.creditsAmount,
    });

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return;
    }

    toast({ title: 'Submitted!', description: 'Your request is pending admin approval.' });
    fetchTransactions();
  }, [userId, fetchTransactions]);

  const approveDeposit = useCallback(async (id: string, addBalanceCb?: () => void) => {
    // Get transaction details
    const { data: txn } = await supabase
      .from('transactions')
      .select('*')
      .eq('id', id)
      .single();

    if (!txn) return;

    // Update transaction status
    const { error } = await supabase
      .from('transactions')
      .update({ status: 'approved' })
      .eq('id', id);

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return;
    }

    // Add credits to user's balance
    const { data: profile } = await supabase
      .from('profiles')
      .select('balance')
      .eq('id', txn.user_id)
      .single();

    if (profile) {
      await supabase
        .from('profiles')
        .update({ balance: Number(profile.balance) + Number(txn.credits_amount) })
        .eq('id', txn.user_id);
    }

    addBalanceCb?.();
    toast({ title: 'Approved!', description: `$${txn.credits_amount} credits added.` });
    fetchTransactions();
  }, [fetchTransactions]);

  const rejectDeposit = useCallback(async (id: string, reason: string) => {
    const { error } = await supabase
      .from('transactions')
      .update({ status: 'rejected', reject_reason: reason })
      .eq('id', id);

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return;
    }

    toast({ title: 'Rejected', description: 'Deposit has been rejected.' });
    fetchTransactions();
  }, [fetchTransactions]);

  const pendingDeposits = depositRequests.filter(d => d.status === 'pending');

  return {
    transactions,
    depositRequests,
    pendingDeposits,
    addTransaction,
    approveDeposit,
    rejectDeposit,
    loading,
  };
}
