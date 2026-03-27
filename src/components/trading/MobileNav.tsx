import { BarChart3, Clock, Trophy, CreditCard, User, HelpCircle, Send } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export function MobileNav() {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { id: '/', icon: BarChart3, label: 'Trade' },
    { id: '/deposit', icon: CreditCard, label: 'Deposit' },
    { id: '/support', icon: HelpCircle, label: 'Support' },
    { id: '/join', icon: Send, label: 'Join Us' },
    { id: '/profile', icon: User, label: 'Profile' },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-card/95 backdrop-blur-md border-t border-border flex h-16 safe-bottom">
      {navItems.map(item => {
        const isActive = location.pathname === item.id;
        return (
          <button
            key={item.id}
            onClick={() => navigate(item.id)}
            className="mobile-nav-icon flex-1 gap-1"
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 ${
              isActive 
                ? 'bg-primary/15 shadow-[0_0_12px_hsl(153_100%_50%/0.3),inset_0_1px_1px_hsl(153_60%_30%/0.3)]' 
                : 'hover:bg-secondary/60'
            }`}
            style={isActive ? {
              background: 'linear-gradient(145deg, hsl(153 60% 18%), hsl(153 40% 10%))',
            } : {}}>
              <item.icon 
                size={18} 
                strokeWidth={isActive ? 2.5 : 1.8} 
                className={`transition-all duration-200 ${
                  isActive ? 'text-primary icon-glow-green' : 'text-muted-foreground'
                }`}
              />
            </div>
            <span className={`text-[9px] font-bold transition-colors ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
