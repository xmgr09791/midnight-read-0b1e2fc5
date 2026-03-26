import { ArrowLeft, BookOpen, TrendingUp, Wallet, Shield, CreditCard, ArrowDownToLine, ArrowUpFromLine, BarChart3, Clock, HelpCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const sections = [
  {
    icon: BookOpen,
    title: 'Getting Started',
    color: 'text-primary',
    content: [
      { q: 'How do I create an account?', a: 'Click the Login button in the top bar, then select "Register". Enter your name, email, and password. You can also sign in with Google for quick registration.' },
      { q: 'What is Demo Mode?', a: 'Demo mode lets you practice trading with $10,000 virtual funds. No real money is involved. Toggle between DEMO and LIVE mode using the button in the top bar.' },
      { q: 'How do I switch to Live Trading?', a: 'Click the DEMO/LIVE toggle in the top bar. You\'ll need to be logged in and have a positive balance to trade with real funds.' },
    ],
  },
  {
    icon: TrendingUp,
    title: 'How to Trade',
    color: 'text-trading-green',
    content: [
      { q: 'How does binary trading work?', a: 'Select an asset (e.g., BTC/USD), choose your investment amount and duration, then predict whether the price will go HIGHER or LOWER. If your prediction is correct at expiry, you earn the payout percentage on your investment.' },
      { q: 'What are the available trade durations?', a: 'Trade durations range from 5 seconds to 5 minutes. Shorter durations offer faster results while longer durations allow more time for price movement.' },
      { q: 'What is the payout percentage?', a: 'Each asset has a payout percentage (e.g., 82%). If you invest $100 and win, you receive $100 + $82 = $182. If you lose, you lose your $100 investment.' },
    ],
  },
  {
    icon: CreditCard,
    title: 'Deposits',
    color: 'text-trading-cyan',
    content: [
      { q: 'How do I deposit funds?', a: 'Go to the Deposit page. Choose your payment method (UPI, Bank Transfer, USDT, or TRX), enter the amount, complete the payment, and submit the transaction ID for verification.' },
      { q: 'What payment methods are accepted?', a: 'We accept UPI, Bank Transfer (NEFT/IMPS/RTGS), USDT (TRC20 network), and TRX. Available methods may vary based on admin settings.' },
      { q: 'How long does a deposit take?', a: 'Deposits are processed after admin verification, typically within 1-24 hours. You\'ll receive a notification once your deposit is approved.' },
    ],
  },
  {
    icon: ArrowUpFromLine,
    title: 'Withdrawals',
    color: 'text-trading-red',
    content: [
      { q: 'How do I withdraw funds?', a: 'Go to the Withdrawal page, select your method (USDT, TRX, or INR), enter the amount and wallet address/UPI ID, then submit your request.' },
      { q: 'What is TDS?', a: 'TDS (Tax Deducted at Source) is automatically deducted from every withdrawal as per regulatory requirements. The current TDS rate is displayed on the withdrawal page.' },
      { q: 'What are the minimum withdrawal amounts?', a: 'Minimum withdrawals: USDT — $10, TRX — $50, INR — $500. The net amount after TDS will be converted at the current exchange rate.' },
    ],
  },
  {
    icon: BarChart3,
    title: 'Reading the Chart',
    color: 'text-trading-gold',
    content: [
      { q: 'What type of chart is used?', a: 'We use professional candlestick charts powered by TradingView\'s Lightweight Charts library. Each candle shows the open, high, low, and close prices for a time period.' },
      { q: 'How do I change timeframes?', a: 'Use the timeframe buttons on the left side of the chart (1m, 5m, 10m, 15m, 30m, 1h, 4h, 1d, 7d, 1M) to change the candlestick duration.' },
      { q: 'What do the colors mean?', a: 'Green candles indicate the price went up (close > open). Red candles indicate the price went down (close < open). The blue dotted line shows the current live price.' },
    ],
  },
  {
    icon: Shield,
    title: 'Security & Account',
    color: 'text-primary',
    content: [
      { q: 'Is my account secure?', a: 'Yes. We use industry-standard encryption, secure authentication, and your passwords are hashed. We recommend using a strong, unique password.' },
      { q: 'Can I change my password?', a: 'Currently, you can reset your password through the login form\'s "Forgot Password" option. A password reset link will be sent to your registered email.' },
      { q: 'How do I contact support?', a: 'Visit the Support page for Telegram support, email support, or community groups. Our team typically responds within 24 hours.' },
    ],
  },
];

export default function UserGuidePage() {
  const navigate = useNavigate();

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 pb-20 md:pb-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-all">
            <ArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-2">
            <BookOpen size={22} className="text-trading-gold" />
            <h1 className="text-xl font-extrabold text-foreground">User Guide</h1>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Everything you need to know about using BinTrade Pro.</p>

        {sections.map((section, idx) => (
          <div key={idx} className="glass-card rounded-xl p-5 md:p-6 space-y-4">
            <h2 className={`text-base font-bold flex items-center gap-2 ${section.color}`}>
              <section.icon size={18} />
              {section.title}
            </h2>
            <div className="space-y-3">
              {section.content.map((item, i) => (
                <div key={i} className="space-y-1">
                  <p className="text-sm font-semibold text-foreground">{item.q}</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
