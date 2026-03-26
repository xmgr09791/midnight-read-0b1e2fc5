import { Users, Search, Edit, CheckCircle, XCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  balance: number;
  demo_balance: number;
  is_admin: boolean;
  created_at: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [editBalance, setEditBalance] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      if (data) setUsers(data as UserProfile[]);
    };
    fetchUsers();
  }, []);

  const filtered = users.filter(u => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return u.name.toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q);
  });

  const handleEditBalance = async (userId: string) => {
    const newBal = parseFloat(editBalance);
    if (isNaN(newBal)) return;
    await supabase.from('profiles').update({ balance: newBal }).eq('id', userId);
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, balance: newBal } : u));
    setEditingUser(null);
    setEditBalance('');
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex items-center gap-3">
          <Users size={24} className="text-primary" />
          <h1 className="text-xl font-extrabold text-foreground">User Management</h1>
          <span className="text-xs text-muted-foreground">({users.length} total)</span>
        </div>

        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search by name or email..."
            className="w-full h-10 bg-secondary border border-border rounded-lg pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50" />
        </div>

        {filtered.map(user => (
          <div key={user.id} className="glass-card rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center font-bold text-xs text-foreground">
                  {user.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="font-semibold text-sm text-foreground flex items-center gap-2">
                    {user.name}
                    {user.is_admin && <span className="text-[8px] px-1.5 py-0.5 rounded bg-trading-gold/15 text-trading-gold font-bold">ADMIN</span>}
                  </div>
                  <div className="text-[10px] text-muted-foreground">{user.email}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {editingUser === user.id ? (
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-muted-foreground">$</span>
                    <input type="number" value={editBalance} onChange={e => setEditBalance(e.target.value)} placeholder={user.balance.toString()} autoFocus
                      className="w-24 h-8 bg-secondary border border-border rounded px-2 text-xs font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50" />
                    <button onClick={() => handleEditBalance(user.id)} className="text-trading-green"><CheckCircle size={16} /></button>
                    <button onClick={() => setEditingUser(null)} className="text-trading-red"><XCircle size={16} /></button>
                  </div>
                ) : (
                  <>
                    <span className="font-mono font-bold text-sm text-foreground">${Number(user.balance).toFixed(2)}</span>
                    <button onClick={() => { setEditingUser(user.id); setEditBalance(user.balance.toString()); }} className="text-muted-foreground hover:text-foreground">
                      <Edit size={14} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
