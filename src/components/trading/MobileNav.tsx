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
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-card border-t border-border flex h-14 safe-bottom">
      {navItems.map(item => {
        const isActive = location.pathname === item.id;
        return (
          <button
            key={item.id}
            onClick={() => navigate(item.id)}
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 transition-all ${
              isActive ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            <item.icon size={18} strokeWidth={isActive ? 2.5 : 2} />
            <span className={`text-[9px] font-semibold ${isActive ? 'text-primary' : ''}`}>{item.label}</span>
            {isActive && <div className="w-4 h-0.5 rounded-full bg-primary mt-0.5" />}
          </button>
        );
      })}
    </nav>
  );
}
