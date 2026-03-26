import { Users, Copy, Check, Link2, TrendingUp } from 'lucide-react';
import { useState } from 'react';

interface ReferralLevel {
  level: number;
  label: string;
  commission: number;
  users: number;
  volume: number;
  earnings: number;
}

const mockLevels: ReferralLevel[] = [
  { level: 1, label: 'Direct Referrals', commission: 5, users: 12, volume: 45000, earnings: 2250 },
  { level: 2, label: 'Level 2', commission: 2, users: 34, volume: 78000, earnings: 1560 },
  { level: 3, label: 'Level 3', commission: 1, users: 89, volume: 120000, earnings: 1200 },
];

export default function ReferralPage() {
  const [copied, setCopied] = useState(false);
  const referralLink = 'https://binarytrading.app/ref/USER123';
  const referralCode = 'USER123';

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const totalEarnings = mockLevels.reduce((sum, l) => sum + l.earnings, 0);
  const totalUsers = mockLevels.reduce((sum, l) => sum + l.users, 0);

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Users size={24} className="text-trading-gold" />
          <h1 className="text-xl font-extrabold text-foreground">Agency Program</h1>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="glass-card rounded-xl p-4 text-center">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Total Referrals</p>
            <p className="text-2xl font-extrabold text-foreground">{totalUsers}</p>
          </div>
          <div className="glass-card rounded-xl p-4 text-center">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Total Earnings</p>
            <p className="text-2xl font-extrabold text-trading-green neon-text-green">${totalEarnings.toLocaleString()}</p>
          </div>
          <div className="glass-card rounded-xl p-4 text-center">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Commission Levels</p>
            <p className="text-2xl font-extrabold text-trading-gold">3</p>
          </div>
        </div>

        {/* Referral Link */}
        <div className="glass-card rounded-xl p-5 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Link2 size={16} className="text-primary" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Your Referral Link</span>
          </div>
          <div className="flex gap-2">
            <div className="flex-1 bg-secondary rounded-lg px-3 py-2.5 flex items-center">
              <span className="font-mono text-xs text-foreground truncate">{referralLink}</span>
            </div>
            <button
              onClick={handleCopy}
              className="px-4 py-2.5 rounded-lg bg-primary text-primary-foreground font-bold text-xs flex items-center gap-1.5 hover:brightness-110 transition-all"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <p className="text-[10px] text-muted-foreground mt-2">Code: <span className="font-mono text-foreground">{referralCode}</span></p>
        </div>

        {/* Commission Levels */}
        <h2 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
          <TrendingUp size={16} className="text-primary" />
          3-Level Commission Breakdown
        </h2>

        <div className="space-y-3">
          {mockLevels.map(level => (
            <div key={level.level} className="glass-card rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="font-bold text-sm text-foreground">{level.label}</span>
                  <span className="ml-2 text-xs font-mono text-trading-gold bg-trading-gold/10 px-2 py-0.5 rounded">
                    {level.commission}%
                  </span>
                </div>
                <span className="font-mono font-bold text-trading-green text-sm">+${level.earnings.toLocaleString()}</span>
              </div>
              <div className="flex gap-4 text-[10px] text-muted-foreground">
                <span>{level.users} users</span>
                <span>•</span>
                <span>${level.volume.toLocaleString()} volume</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
