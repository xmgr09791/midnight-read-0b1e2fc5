import { BarChart3, Clock, Trophy, MessageCircle, Settings, CreditCard, Users, Shield, Receipt, User, HelpCircle, Send } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

interface TradingSidebarProps {
  onAdminOpen: () => void;
  isAdmin?: boolean;
  logoUrl?: string;
  siteName?: string;
}

const navItems = [
  { id: '/', icon: BarChart3, label: 'Trade', color: 'text-trading-green' },
  { id: '/history', icon: Clock, label: 'History', color: 'text-trading-cyan' },
  { id: '/transactions', icon: Receipt, label: 'Txns', color: 'text-trading-gold' },
  { id: '/leaderboard', icon: Trophy, label: 'Leaders', color: 'text-trading-gold' },
  { id: '/deposit', icon: CreditCard, label: 'Deposit', color: 'text-trading-green' },
  { id: '/referral', icon: Users, label: 'Referral', color: 'text-trading-cyan' },
  { id: '/profile', icon: User, label: 'Profile', color: 'text-primary' },
  { id: '/support', icon: HelpCircle, label: 'Support', color: 'text-muted-foreground' },
  { id: '/join', icon: Send, label: 'Join Us', color: 'text-primary' },
];

export function TradingSidebar({ onAdminOpen, isAdmin, logoUrl, siteName = 'BT' }: TradingSidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <aside className="hidden md:flex flex-col w-[72px] bg-card border-r border-border items-center py-4 gap-1.5 overflow-y-auto scrollbar-hide">
      {/* Logo */}
      <div className="icon-3d icon-3d-md mb-4 cursor-pointer" onClick={() => navigate('/')} style={{
        background: 'linear-gradient(145deg, hsl(153 80% 45%), hsl(153 100% 35%))',
        boxShadow: '4px 4px 12px hsl(222 67% 2% / 0.8), -2px -2px 8px hsl(153 40% 25% / 0.3), 0 0 20px hsl(153 100% 50% / 0.3)'
      }}>
        {logoUrl ? (
          <img src={logoUrl} alt={siteName} className="w-7 h-7 rounded-lg object-contain" />
        ) : (
          <span className="text-primary-foreground font-black text-sm tracking-tight">{siteName.substring(0, 2).toUpperCase()}</span>
        )}
      </div>
      
      {navItems.map(item => {
        const isActive = location.pathname === item.id;
        return (
          <button
            key={item.id}
            onClick={() => navigate(item.id)}
            className={`icon-3d icon-3d-sm flex flex-col items-center justify-center gap-0.5 ${
              isActive ? 'icon-3d-active' : ''
            }`}
            title={item.label}
          >
            <item.icon size={16} className={`transition-all duration-200 ${
              isActive ? 'text-primary icon-glow-green' : 'text-muted-foreground'
            }`} strokeWidth={isActive ? 2.5 : 2} />
            <span className={`text-[7px] font-semibold transition-colors ${
              isActive ? 'text-primary' : 'text-muted-foreground'
            }`}>{item.label}</span>
          </button>
        );
      })}

      {isAdmin && (
        <div className="mt-auto space-y-1.5">
          <button
            onClick={() => navigate('/admin')}
            className={`icon-3d icon-3d-sm flex flex-col items-center justify-center gap-0.5 ${
              location.pathname.startsWith('/admin')
                ? 'icon-3d-active'
                : ''
            }`}
            style={location.pathname.startsWith('/admin') ? {
              background: 'linear-gradient(145deg, hsl(45 80% 25%), hsl(45 60% 15%))',
              boxShadow: '4px 4px 10px hsl(222 67% 2% / 0.7), -2px -2px 8px hsl(45 40% 20% / 0.3), 0 0 12px hsl(45 100% 55% / 0.2)'
            } : {}}
          >
            <Shield size={14} className={`transition-all duration-200 ${
              location.pathname.startsWith('/admin') ? 'text-trading-gold icon-glow-gold' : 'text-muted-foreground/30'
            }`} />
            <span className={`text-[7px] font-semibold ${
              location.pathname.startsWith('/admin') ? 'text-trading-gold' : 'text-muted-foreground/30'
            }`}>Admin</span>
          </button>
          <button
            onClick={onAdminOpen}
            className="icon-3d icon-3d-sm flex flex-col items-center justify-center gap-0.5"
          >
            <Settings size={14} className="text-muted-foreground/30 transition-all duration-200" />
            <span className="text-[7px] font-semibold text-muted-foreground/30">Config</span>
          </button>
        </div>
      )}
    </aside>
  );
}
