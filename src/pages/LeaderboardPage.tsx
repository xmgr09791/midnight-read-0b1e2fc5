import { Trophy, TrendingUp, Medal } from 'lucide-react';
import { useState, useEffect } from 'react';
import defaultAvatar from '@/assets/default-avatar.png';

interface LeaderEntry {
  rank: number;
  name: string;
  profit: number;
  trades: number;
  winRate: number;
}

const AVATAR_STYLES = [
  'adventurer', 'adventurer-neutral', 'avataaars', 'big-ears', 'big-smile',
  'bottts', 'croodles', 'fun-emoji', 'icons', 'identicon',
  'lorelei', 'micah', 'miniavs', 'open-peeps', 'personas',
];

const getRandomAvatarUrl = (seed: string) => {
  const style = AVATAR_STYLES[Math.abs(seed.charCodeAt(0) + seed.charCodeAt(1)) % AVATAR_STYLES.length];
  return `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(seed)}`;
};

const generateLeaderboard = (): LeaderEntry[] => {
  const names = [
    'Alex_Trader', 'CryptoKing99', 'MarketWolf', 'ProTrader_X', 'BitMaster',
    'NeonBull', 'SilverFox_FX', 'GoldHawk', 'DiamondHands', 'TradeStar',
    'FlashBTC', 'MoonShot', 'QuickPips', 'VortexFX', 'ZenTrader',
  ];

  return names.map((name, i) => ({
    rank: i + 1,
    name,
    profit: Math.round((15000 - i * 800 + Math.random() * 500) * 100) / 100,
    trades: Math.floor(30 + Math.random() * 70),
    winRate: Math.round((85 - i * 2.5 + Math.random() * 5) * 10) / 10,
  }));
};

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderEntry[]>([]);

  useEffect(() => {
    setLeaderboard(generateLeaderboard());
  }, []);

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'text-trading-gold neon-text-gold';
    if (rank === 2) return 'text-foreground';
    if (rank === 3) return 'text-trading-gold/70';
    return 'text-muted-foreground';
  };

  const getRankBg = (rank: number) => {
    if (rank === 1) return 'bg-trading-gold/10 neon-border-green';
    if (rank <= 3) return 'bg-secondary/50';
    return '';
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Trophy size={24} className="text-trading-gold" />
          <h1 className="text-xl font-extrabold text-foreground">Top Traders Today</h1>
        </div>

        <div className="space-y-2">
          {leaderboard.map(entry => (
            <div
              key={entry.rank}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all hover:bg-secondary/30 ${getRankBg(entry.rank)}`}
            >
              <div className={`w-8 text-center font-mono font-extrabold text-sm ${getRankColor(entry.rank)}`}>
                {entry.rank <= 3 ? <Medal size={18} className="mx-auto" /> : `#${entry.rank}`}
              </div>

              <img
                src={getRandomAvatarUrl(entry.name)}
                alt={entry.name}
                className="w-9 h-9 rounded-lg bg-secondary object-cover"
                loading="lazy"
                width={36}
                height={36}
                onError={(e) => { (e.target as HTMLImageElement).src = defaultAvatar; }}
              />

              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm text-foreground truncate">{entry.name}</div>
                <div className="text-[10px] text-muted-foreground">
                  {entry.trades} trades • {entry.winRate}% win rate
                </div>
              </div>

              <div className="text-right">
                <div className="font-mono font-bold text-sm text-trading-green">
                  +${entry.profit.toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
