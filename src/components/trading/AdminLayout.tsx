import { Shield, BarChart3, Users, ArrowDownToLine, ArrowUpFromLine, Coins, Activity, Gauge, Settings } from 'lucide-react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

const adminNav = [
  { path: '/admin', label: 'Overview', icon: BarChart3 },
  { path: '/admin/deposits', label: 'Deposits', icon: ArrowDownToLine },
  { path: '/admin/withdrawals', label: 'Withdrawals', icon: ArrowUpFromLine },
  { path: '/admin/users', label: 'Users', icon: Users },
  { path: '/admin/assets', label: 'Assets', icon: Coins },
  { path: '/admin/market', label: 'Market', icon: Activity },
  { path: '/admin/risk', label: 'Risk', icon: Gauge },
  { path: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        setIsAdmin(false);
        return;
      }
      const { data } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', session.user.id)
        .single();
      setIsAdmin(!!data?.is_admin);
    };
    checkAdmin();
  }, []);

  if (isAdmin === null) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex-1 flex overflow-hidden">
      <aside className="hidden md:flex flex-col w-48 bg-card border-r border-border py-4 px-2 gap-1 overflow-y-auto">
        <div className="flex items-center gap-2 px-3 mb-4">
          <Shield size={18} className="text-trading-gold" />
          <span className="font-extrabold text-sm text-foreground">Admin Panel</span>
        </div>
        {adminNav.map(item => (
          <button key={item.path} onClick={() => navigate(item.path)}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold transition-all text-left ${
              location.pathname === item.path
                ? 'bg-trading-gold/15 text-trading-gold'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
            }`}>
            <item.icon size={14} />
            {item.label}
          </button>
        ))}
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="md:hidden flex gap-1 px-3 pt-3 overflow-x-auto">
          {adminNav.map(item => (
            <button key={item.path} onClick={() => navigate(item.path)}
              className={`flex items-center gap-1 px-3 py-2 rounded-lg text-[10px] font-bold whitespace-nowrap transition-all ${
                location.pathname === item.path
                  ? 'bg-trading-gold/15 text-trading-gold'
                  : 'bg-secondary text-muted-foreground'
              }`}>
              <item.icon size={12} />
              {item.label}
            </button>
          ))}
        </div>
        {children}
      </div>
    </div>
  );
}
