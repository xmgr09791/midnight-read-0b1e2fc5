import { ArrowUpFromLine } from 'lucide-react';
import { AdminDepositDesk } from '@/components/trading/AdminDepositDesk';
import type { DepositRequest } from '@/hooks/useFinancialState';

interface AdminWithdrawalsPageProps {
  withdrawalRequests: DepositRequest[];
  onApprove: (id: string) => void;
  onReject: (id: string, reason: string) => void;
}

export default function AdminWithdrawalsPage({ withdrawalRequests, onApprove, onReject }: AdminWithdrawalsPageProps) {
  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <ArrowUpFromLine size={24} className="text-trading-red" />
          <h1 className="text-xl font-extrabold text-foreground">Withdrawal Requests</h1>
        </div>
        <AdminDepositDesk deposits={withdrawalRequests} onApprove={onApprove} onReject={onReject} type="withdrawal" />
      </div>
    </div>
  );
}
