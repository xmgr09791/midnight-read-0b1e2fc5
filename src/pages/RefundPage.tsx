import { ArrowLeft, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function RefundPage() {
  const navigate = useNavigate();

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 pb-20 md:pb-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-all">
            <ArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-2">
            <RotateCcw size={22} className="text-primary" />
            <h1 className="text-xl font-extrabold text-foreground">Refund & Cancellation Policy</h1>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Last updated: March 26, 2026</p>

        <div className="glass-card rounded-xl p-5 md:p-6 space-y-4">
          <h2 className="text-base font-bold text-foreground">1. Overview</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            This Refund & Cancellation Policy outlines the terms under which users may request refunds or cancel transactions on our platform. By using our services, you agree to the terms described below.
          </p>
        </div>

        <div className="glass-card rounded-xl p-5 md:p-6 space-y-4">
          <h2 className="text-base font-bold text-foreground">2. Deposits</h2>
          <ul className="list-disc list-inside text-sm text-muted-foreground leading-relaxed space-y-2">
            <li>Deposits made via UPI, Bank Transfer, USDT, or TRX are <strong className="text-foreground">non-refundable</strong> once credited to your trading account.</li>
            <li>If a deposit fails or is not credited within 24 hours, please contact our support team with your transaction reference ID for resolution.</li>
            <li>Duplicate deposits caused by technical errors will be refunded to the original payment method within 5-7 business days after verification.</li>
          </ul>
        </div>

        <div className="glass-card rounded-xl p-5 md:p-6 space-y-4">
          <h2 className="text-base font-bold text-foreground">3. Trading Transactions</h2>
          <ul className="list-disc list-inside text-sm text-muted-foreground leading-relaxed space-y-2">
            <li>All trades placed on the platform are <strong className="text-foreground">final and non-cancellable</strong> once executed.</li>
            <li>Profits and losses from trades are settled automatically based on market outcomes.</li>
            <li>We do not offer refunds on trading losses as they are inherent to market activity.</li>
          </ul>
        </div>

        <div className="glass-card rounded-xl p-5 md:p-6 space-y-4">
          <h2 className="text-base font-bold text-foreground">4. Withdrawals</h2>
          <ul className="list-disc list-inside text-sm text-muted-foreground leading-relaxed space-y-2">
            <li>Withdrawal requests once submitted cannot be cancelled after admin approval.</li>
            <li>Pending withdrawal requests can be cancelled by contacting support before they are processed.</li>
            <li>Applicable TDS and platform fees are non-refundable.</li>
            <li>Withdrawals are processed within 1-3 business days depending on the method chosen.</li>
          </ul>
        </div>

        <div className="glass-card rounded-xl p-5 md:p-6 space-y-4">
          <h2 className="text-base font-bold text-foreground">5. Account Closure</h2>
          <ul className="list-disc list-inside text-sm text-muted-foreground leading-relaxed space-y-2">
            <li>Users may request account closure at any time by contacting support.</li>
            <li>Remaining balance (if any) will be processed as a withdrawal after deducting applicable fees and TDS.</li>
            <li>Bonus or promotional credits are non-withdrawable and will be forfeited upon account closure.</li>
          </ul>
        </div>

        <div className="glass-card rounded-xl p-5 md:p-6 space-y-4">
          <h2 className="text-base font-bold text-foreground">6. Exceptional Refunds</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            In rare cases of platform errors, system downtime affecting active trades, or unauthorized transactions, refunds may be issued at the sole discretion of the platform management after thorough investigation.
          </p>
        </div>

        <div className="glass-card rounded-xl p-5 md:p-6 space-y-4">
          <h2 className="text-base font-bold text-foreground">7. How to Request a Refund</h2>
          <ul className="list-disc list-inside text-sm text-muted-foreground leading-relaxed space-y-2">
            <li>Contact our support team via Telegram or Email with your registered email address and transaction details.</li>
            <li>Refund requests must be raised within 7 days of the transaction date.</li>
            <li>All refund requests are reviewed within 3-5 business days.</li>
          </ul>
        </div>

        <div className="glass-card rounded-xl p-5 md:p-6 space-y-4">
          <h2 className="text-base font-bold text-foreground">8. Contact Us</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            For any refund or cancellation queries, please reach out to our support team through the Support page or email us directly.
          </p>
        </div>
      </div>
    </div>
  );
}
