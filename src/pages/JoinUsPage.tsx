import { ArrowLeft, MessageCircle, Users, ExternalLink, Gift, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface JoinUsPageProps {
  telegramChannel?: string;
  telegramGroup?: string;
}

export default function JoinUsPage({ telegramChannel = 'https://t.me/glowtrade', telegramGroup = 'https://t.me/glowtradechat' }: JoinUsPageProps) {
  const navigate = useNavigate();

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
      <div className="max-w-lg mx-auto space-y-5">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/')} className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-all">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-lg font-bold text-foreground">Join Our Community</h1>
            <p className="text-xs text-muted-foreground">Stay updated & connect with traders</p>
          </div>
        </div>

        {/* Hero card */}
        <div className="glass-card rounded-2xl p-6 text-center space-y-3 neon-border-green">
          <div className="w-20 h-20 rounded-2xl bg-[hsl(200,100%,50%)]/15 flex items-center justify-center mx-auto">
            <MessageCircle size={36} className="text-[hsl(200,100%,50%)]" />
          </div>
          <h2 className="text-xl font-extrabold text-foreground">Join Us on Telegram</h2>
          <p className="text-xs text-muted-foreground max-w-xs mx-auto">
            Get trading signals, platform updates, bonuses, and connect with our growing community of traders.
          </p>
        </div>

        {/* Links */}
        <div className="space-y-3">
          <a
            href={telegramChannel}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-card rounded-xl p-4 flex items-center gap-4 hover:bg-secondary/50 transition-all block"
          >
            <div className="w-12 h-12 rounded-xl bg-[hsl(200,100%,50%)]/10 flex items-center justify-center">
              <Star size={22} className="text-[hsl(200,100%,50%)]" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-sm text-foreground">Official Channel</h3>
              <p className="text-[10px] text-muted-foreground">Signals, updates & announcements</p>
            </div>
            <ExternalLink size={16} className="text-muted-foreground" />
          </a>

          <a
            href={telegramGroup}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-card rounded-xl p-4 flex items-center gap-4 hover:bg-secondary/50 transition-all block"
          >
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Users size={22} className="text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-sm text-foreground">Community Group</h3>
              <p className="text-[10px] text-muted-foreground">Chat with traders & share strategies</p>
            </div>
            <ExternalLink size={16} className="text-muted-foreground" />
          </a>
        </div>

        {/* Benefits */}
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
            <Gift size={14} className="text-trading-gold" /> Why Join?
          </h3>
          <div className="space-y-2">
            {[
              '🔥 Free trading signals daily',
              '💰 Exclusive deposit bonuses',
              '📊 Market analysis & tips',
              '🤝 Connect with pro traders',
              '🚀 First access to new features',
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
