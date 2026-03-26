import { BarChart3, Clock, Trophy, MessageCircle, Settings, CreditCard, Users, Shield, Receipt, User, HelpCircle, Send } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

interface TradingSidebarProps {
  onAdminOpen: () => void;
  isAdmin?: boolean;
}

const navItems = [
  { id: '/', icon: BarChart3, label: 'Trade' },
  { id: '/history', icon: Clock, label: 'History' },
  { id: '/transactions', icon: Receipt, label: 'Txns' },
  { id: '/leaderboard', icon: Trophy, label: 'Leaders' },
  { id: '/deposit', icon: CreditCard, label: 'Deposit' },
  { id: '/referral', icon: Users, label: 'Referral' },
  { id: '/profile', icon: User, label: 'Profile' },
  { id: '/support', icon: HelpCircle, label: 'Support' },
  { id: '/join', icon: Send, label: 'Join Us' },
];

export function TradingSidebar({ onAdminOpen, isAdmin }: TradingSidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <aside className="hidden md:flex flex-col w-[68px] bg-card border-r border-border items-center py-4 gap-1 overflow-y-auto scrollbar-hide">
      <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center mb-4">
        <span className="text-primary-foreground font-black text-sm tracking-tight">BT</span>
      </div>
      
      {navItems.map(item => (
        <button
          key={item.id}
          onClick={() => navigate(item.id)}
          className={`w-12 h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all duration-200 ${
            location.pathname === item.id
              ? 'bg-primary/10 text-primary neon-border-green'
              : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
          }`}
        >
          <item.icon size={16} />
          <span className="text-[7px] font-semibold">{item.label}</span>
        </button>
      ))}

      {isAdmin && (
        <div className="mt-auto space-y-1">
          <button
            onClick={() => navigate('/admin')}
            className={`w-12 h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all ${
              location.pathname.startsWith('/admin')
                ? 'bg-trading-gold/10 text-trading-gold'
                : 'text-muted-foreground/30 hover:text-muted-foreground'
            }`}
          >
            <Shield size={14} />
            <span className="text-[7px] font-semibold">Admin</span>
          </button>
          <button
            onClick={onAdminOpen}
            className="w-12 h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 text-muted-foreground/20 hover:text-muted-foreground transition-colors"
          >
            <Settings size={14} />
            <span className="text-[7px] font-semibold">Config</span>
          </button>
        </div>
      )}
    </aside>
  );
}
