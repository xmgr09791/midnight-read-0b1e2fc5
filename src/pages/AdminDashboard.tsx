import { Shield, Users, DollarSign, Activity, TrendingUp, TrendingDown, Edit, CheckCircle, XCircle, BarChart3, ArrowUpDown, Search, Target, ToggleLeft, ToggleRight, Bell, Wifi, Coins, Gauge, Link2 } from 'lucide-react';
import { useState, useMemo } from 'react';
import type { Trade } from '@/hooks/useTradingState';
import type { ManagedAsset } from '@/hooks/useAssetManager';
import type { DepositRequest } from '@/hooks/useFinancialState';
import { AdminAssetManager } from '@/components/trading/AdminAssetManager';
import { AdminDepositDesk } from '@/components/trading/AdminDepositDesk';
import { RiskManager, type RiskLevel } from '@/components/trading/RiskManager';

interface MockUser {
  id: string;
  name: string;
  email: string;
  balance: number;
  totalDeposits: number;
  totalWithdrawals: number;
  trades: number;
  winCount: number;
  lossCount: number;
  status: 'active' | 'suspended';
  forcedResult?: 'win' | 'loss' | null;
}

interface WithdrawalRequest {
  id: string;
  user: string;
  amount: number;
  address: string;
  method: 'USDT' | 'TRX';
  status: 'pending' | 'approved' | 'rejected';
  date: string;
}

const mockUsers: MockUser[] = [
  { id: '1', name: 'Alex_Trader', email: 'alex@email.com', balance: 5420, totalDeposits: 10000, totalWithdrawals: 3500, trades: 145, winCount: 78, lossCount: 67, status: 'active' },
  { id: '2', name: 'CryptoKing99', email: 'crypto@email.com', balance: 12300, totalDeposits: 15000, totalWithdrawals: 5000, trades: 320, winCount: 190, lossCount: 130, status: 'active' },
  { id: '3', name: 'MarketWolf', email: 'wolf@email.com', balance: 890, totalDeposits: 5000, totalWithdrawals: 2000, trades: 67, winCount: 25, lossCount: 42, status: 'active' },
  { id: '4', name: 'ProTrader_X', email: 'pro@email.com', balance: 25000, totalDeposits: 30000, totalWithdrawals: 8000, trades: 512, winCount: 310, lossCount: 202, status: 'active' },
  { id: '5', name: 'BitMaster', email: 'bit@email.com', balance: 340, totalDeposits: 2000, totalWithdrawals: 0, trades: 23, winCount: 8, lossCount: 15, status: 'suspended' },
  { id: '6', name: 'NeonBull', email: 'neon@email.com', balance: 8700, totalDeposits: 12000, totalWithdrawals: 4000, trades: 210, winCount: 125, lossCount: 85, status: 'active' },
];

const mockWithdrawals: WithdrawalRequest[] = [
  { id: 'w1', user: 'CryptoKing99', amount: 2000, address: 'TXrQ3aKN...gRCvS7', method: 'USDT', status: 'pending', date: '2026-02-25' },
  { id: 'w2', user: 'ProTrader_X', amount: 5000, address: 'TNp8WjR2...kLmP4Q', method: 'USDT', status: 'pending', date: '2026-02-25' },
  { id: 'w3', user: 'NeonBull', amount: 1500, address: 'TQw9YsN3...vBnR1X', method: 'TRX', status: 'pending', date: '2026-02-25' },
  { id: 'w4', user: 'Alex_Trader', amount: 500, address: 'TQw9YsN3...vBnR1X', method: 'USDT', status: 'approved', date: '2026-02-24' },
];

interface PlatformLinks {
  telegramChannel: string;
  telegramGroup: string;
  telegramSupport: string;
  emailSupport: string;
  apkUrl: string;
}

interface AdminDashboardProps {
  forcedDirection: 'up' | 'down' | null;
  onForceDirection: (dir: 'up' | 'down' | null) => void;
  marketMode: 'auto' | 'manual';
  onMarketModeChange: (mode: 'auto' | 'manual') => void;
  isLive: boolean;
  tradeHistory: Trade[];
  onForceUserResult?: (userId: string, result: 'win' | 'loss') => void;
  managedAssets?: ManagedAsset[];
  onAddAsset?: (asset: Omit<ManagedAsset, 'id'>) => void;
  onUpdateAsset?: (id: string, updates: Partial<ManagedAsset>) => void;
  onRemoveAsset?: (id: string) => void;
  onToggleAssetActive?: (id: string) => void;
  depositRequests?: DepositRequest[];
  onApproveDeposit?: (id: string) => void;
  onRejectDeposit?: (id: string, reason: string) => void;
  riskLevel?: RiskLevel;
  onRiskChange?: (level: RiskLevel) => void;
  exchangeRate?: number;
  onExchangeRateChange?: (rate: number) => void;
  platformLinks?: PlatformLinks;
  onPlatformLinksChange?: (links: PlatformLinks) => void;
}

export default function AdminDashboard({ forcedDirection, onForceDirection, marketMode, onMarketModeChange, isLive, tradeHistory, onForceUserResult, managedAssets, onAddAsset, onUpdateAsset, onRemoveAsset, onToggleAssetActive, depositRequests, onApproveDeposit, onRejectDeposit, riskLevel = 'medium', onRiskChange, exchangeRate = 92, onExchangeRateChange, platformLinks, onPlatformLinksChange }: AdminDashboardProps) {
  const [users, setUsers] = useState(mockUsers);
  const [withdrawals, setWithdrawals] = useState(mockWithdrawals);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [editBalance, setEditBalance] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState<'overview' | 'users' | 'withdrawals' | 'market' | 'analytics' | 'assets' | 'deposits' | 'risk' | 'links'>('overview');
  const [notifications, setNotifications] = useState<string[]>([]);

  const totalDeposits = users.reduce((s, u) => s + u.totalDeposits, 0);
  const totalWithdrawalsAmt = users.reduce((s, u) => s + u.totalWithdrawals, 0);
  const totalBalance = users.reduce((s, u) => s + u.balance, 0);
  const totalTrades = users.reduce((s, u) => s + u.trades, 0);
  const platformProfit = totalDeposits - totalWithdrawalsAmt - totalBalance;
  const pendingWithdrawals = withdrawals.filter(w => w.status === 'pending');

  const filteredUsers = useMemo(() => {
    if (!searchQuery) return users;
    const q = searchQuery.toLowerCase();
    return users.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.id.includes(q));
  }, [users, searchQuery]);

  // Analytics data
  const topWinners = useMemo(() => 
    [...users].sort((a, b) => (b.winCount / Math.max(b.trades, 1)) - (a.winCount / Math.max(a.trades, 1))).slice(0, 10),
    [users]
  );
  const topLosers = useMemo(() =>
    [...users].sort((a, b) => (b.lossCount / Math.max(b.trades, 1)) - (a.lossCount / Math.max(a.trades, 1))).slice(0, 10),
    [users]
  );

  // Profit distribution data for bar visualization
  const profitData = useMemo(() => {
    const hours = Array.from({ length: 8 }, (_, i) => ({
      hour: `${9 + i * 2}:00`,
      profit: Math.round(500 + Math.random() * 3000),
      losses: Math.round(300 + Math.random() * 2000),
    }));
    return hours;
  }, []);

  const handleEditBalance = (userId: string) => {
    setUsers(prev => prev.map(u =>
      u.id === userId ? { ...u, balance: parseFloat(editBalance) || u.balance } : u
    ));
    setEditingUser(null);
    setEditBalance('');
  };

  const handleWithdrawal = (id: string, status: 'approved' | 'rejected') => {
    const w = withdrawals.find(w => w.id === id);
    setWithdrawals(prev => prev.map(w => w.id === id ? { ...w, status } : w));
    if (w) {
      const msg = `${w.user}'s withdrawal of $${w.amount} has been ${status}`;
      setNotifications(prev => [msg, ...prev].slice(0, 10));
    }
  };

  const handleForceResult = (userId: string, result: 'win' | 'loss') => {
    setUsers(prev => prev.map(u =>
      u.id === userId ? { ...u, forcedResult: u.forcedResult === result ? null : result } : u
    ));
    onForceUserResult?.(userId, result);
  };

  const pendingDepositCount = depositRequests?.filter(d => d.status === 'pending').length || 0;

  const sections = [
    { id: 'overview' as const, label: 'Overview', icon: BarChart3 },
    { id: 'assets' as const, label: 'Assets', icon: Coins },
    { id: 'deposits' as const, label: `Deposits ${pendingDepositCount ? `(${pendingDepositCount})` : ''}`, icon: ArrowUpDown },
    { id: 'users' as const, label: 'Users', icon: Users },
    { id: 'withdrawals' as const, label: `Withdrawals ${pendingWithdrawals.length ? `(${pendingWithdrawals.length})` : ''}`, icon: ArrowUpDown },
    { id: 'market' as const, label: 'Market Control', icon: Activity },
    { id: 'risk' as const, label: 'Risk & Rates', icon: Gauge },
    { id: 'analytics' as const, label: 'Analytics', icon: TrendingUp },
    { id: 'links' as const, label: 'Links & Social', icon: Link2 },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Shield size={24} className="text-trading-gold" />
            <h1 className="text-xl font-extrabold text-foreground">Admin Dashboard</h1>
            <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-[9px] font-bold ${isLive ? 'bg-trading-green/10 text-trading-green' : 'bg-muted text-muted-foreground'}`}>
              <Wifi size={10} /> {isLive ? 'LIVE FEED' : 'SIMULATED'}
            </div>
          </div>
          {notifications.length > 0 && (
            <div className="relative">
              <Bell size={18} className="text-trading-gold" />
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-trading-red rounded-full text-[8px] font-bold text-destructive-foreground flex items-center justify-center">
                {notifications.length}
              </span>
            </div>
          )}
        </div>

        {/* Section tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {sections.map(s => (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                activeSection === s.id
                  ? 'bg-trading-gold/15 text-trading-gold border border-trading-gold/25'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              <s.icon size={14} />
              {s.label}
            </button>
          ))}
        </div>

        {/* Overview */}
        {activeSection === 'overview' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div className="glass-card rounded-xl p-4">
                <DollarSign size={16} className="text-trading-green mb-2" />
                <p className="text-[9px] text-muted-foreground uppercase tracking-wider">Total Deposits</p>
                <p className="text-lg font-extrabold text-foreground font-mono">${totalDeposits.toLocaleString()}</p>
              </div>
              <div className="glass-card rounded-xl p-4">
                <DollarSign size={16} className="text-trading-red mb-2" />
                <p className="text-[9px] text-muted-foreground uppercase tracking-wider">Total Withdrawals</p>
                <p className="text-lg font-extrabold text-foreground font-mono">${totalWithdrawalsAmt.toLocaleString()}</p>
              </div>
              <div className="glass-card rounded-xl p-4">
                <TrendingUp size={16} className="text-trading-gold mb-2" />
                <p className="text-[9px] text-muted-foreground uppercase tracking-wider">Platform Profit</p>
                <p className={`text-lg font-extrabold font-mono ${platformProfit >= 0 ? 'text-trading-green' : 'text-trading-red'}`}>
                  ${Math.abs(platformProfit).toLocaleString()}
                </p>
              </div>
              <div className="glass-card rounded-xl p-4">
                <Users size={16} className="text-accent mb-2" />
                <p className="text-[9px] text-muted-foreground uppercase tracking-wider">Active Users</p>
                <p className="text-lg font-extrabold text-foreground">{users.filter(u => u.status === 'active').length}</p>
              </div>
              <div className="glass-card rounded-xl p-4">
                <Activity size={16} className="text-trading-cyan mb-2" />
                <p className="text-[9px] text-muted-foreground uppercase tracking-wider">Total Trades</p>
                <p className="text-lg font-extrabold text-foreground">{totalTrades.toLocaleString()}</p>
              </div>
            </div>

            {/* Pending withdrawals alert */}
            {pendingWithdrawals.length > 0 && (
              <div className="glass-card rounded-xl p-4 neon-border-red">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ArrowUpDown size={16} className="text-trading-red" />
                    <span className="text-sm font-bold text-foreground">{pendingWithdrawals.length} Pending Withdrawals</span>
                    <span className="font-mono text-xs text-trading-red">
                      ${pendingWithdrawals.reduce((s, w) => s + w.amount, 0).toLocaleString()}
                    </span>
                  </div>
                  <button onClick={() => setActiveSection('withdrawals')} className="text-xs font-bold text-primary hover:text-primary/80">
                    Review →
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Users with search and user-specific control */}
        {activeSection === 'users' && (
          <div className="space-y-3">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search by name, email, or ID..."
                className="w-full h-10 bg-secondary border border-border rounded-lg pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </div>

            {filteredUsers.map(user => (
              <div key={user.id} className="glass-card rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center font-bold text-xs text-foreground">
                      {user.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-foreground flex items-center gap-2">
                        {user.name}
                        <span className="text-[9px] font-mono text-muted-foreground">ID: {user.id}</span>
                      </div>
                      <div className="text-[10px] text-muted-foreground">{user.email}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {editingUser === user.id ? (
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-muted-foreground">$</span>
                        <input
                          type="number"
                          value={editBalance}
                          onChange={e => setEditBalance(e.target.value)}
                          placeholder={user.balance.toString()}
                          className="w-24 h-8 bg-secondary border border-border rounded px-2 text-xs font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
                          autoFocus
                        />
                        <button onClick={() => handleEditBalance(user.id)} className="text-trading-green hover:text-trading-green-glow">
                          <CheckCircle size={16} />
                        </button>
                        <button onClick={() => setEditingUser(null)} className="text-trading-red">
                          <XCircle size={16} />
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="font-mono font-bold text-sm text-foreground">${user.balance.toLocaleString()}</span>
                        <button
                          onClick={() => { setEditingUser(user.id); setEditBalance(user.balance.toString()); }}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <Edit size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Stats row */}
                <div className="flex gap-3 text-[10px] text-muted-foreground mb-2">
                  <span>Deposits: <span className="text-foreground font-semibold">${user.totalDeposits.toLocaleString()}</span></span>
                  <span>W/L: <span className="text-trading-green font-semibold">{user.winCount}</span>/<span className="text-trading-red font-semibold">{user.lossCount}</span></span>
                  <span className={user.status === 'active' ? 'text-trading-green' : 'text-trading-red'}>● {user.status}</span>
                </div>

                {/* Force next trade result */}
                <div className="flex items-center gap-2 pt-2 border-t border-border">
                  <Target size={12} className="text-muted-foreground" />
                  <span className="text-[10px] text-muted-foreground">Next trade:</span>
                  <button
                    onClick={() => handleForceResult(user.id, 'win')}
                    className={`px-2.5 py-1 rounded text-[10px] font-bold transition-all ${
                      user.forcedResult === 'win' ? 'bg-trading-green/20 text-trading-green neon-border-green' : 'bg-secondary text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Force WIN
                  </button>
                  <button
                    onClick={() => handleForceResult(user.id, 'loss')}
                    className={`px-2.5 py-1 rounded text-[10px] font-bold transition-all ${
                      user.forcedResult === 'loss' ? 'bg-trading-red/20 text-trading-red neon-border-red' : 'bg-secondary text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Force LOSS
                  </button>
                  {user.forcedResult && (
                    <button
                      onClick={() => handleForceResult(user.id, user.forcedResult!)}
                      className="text-[9px] text-muted-foreground hover:text-foreground ml-1"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Withdrawals with instant actions */}
        {activeSection === 'withdrawals' && (
          <div className="space-y-2">
            {withdrawals.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">No withdrawal requests</div>
            ) : (
              withdrawals.map(w => (
                <div key={w.id} className={`glass-card rounded-xl p-4 ${w.status === 'pending' ? 'neon-border-red' : ''}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-sm text-foreground flex items-center gap-2">
                        {w.user}
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                          w.method === 'USDT' ? 'bg-primary/10 text-primary' : 'bg-trading-gold/10 text-trading-gold'
                        }`}>{w.method}</span>
                      </div>
                      <div className="text-[10px] text-muted-foreground font-mono mt-0.5">{w.address} • {w.date}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-foreground">${w.amount.toLocaleString()}</span>
                      {w.status === 'pending' ? (
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => handleWithdrawal(w.id, 'approved')}
                            className="px-3 py-2 rounded-lg bg-trading-green/15 text-trading-green text-xs font-bold hover:bg-trading-green/25 transition-all active:scale-95"
                          >
                            ✓ Approve
                          </button>
                          <button
                            onClick={() => handleWithdrawal(w.id, 'rejected')}
                            className="px-3 py-2 rounded-lg bg-trading-red/15 text-trading-red text-xs font-bold hover:bg-trading-red/25 transition-all active:scale-95"
                          >
                            ✕ Reject
                          </button>
                        </div>
                      ) : (
                        <span className={`text-xs font-bold px-2.5 py-1.5 rounded-lg ${
                          w.status === 'approved' ? 'text-trading-green bg-trading-green/10' : 'text-trading-red bg-trading-red/10'
                        }`}>
                          {w.status.toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Market Control with Auto/Manual toggle */}
        {activeSection === 'market' && (
          <div className="space-y-4 max-w-lg">
            {/* Quick navigation to Assets */}
            <div className="glass-card rounded-xl p-4 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm text-foreground">Quick Actions</h4>
                <p className="text-[10px] text-muted-foreground">Manage coins listed on the platform</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveSection('assets')}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-trading-cyan/15 text-trading-cyan text-xs font-bold hover:bg-trading-cyan/25 transition-all"
                >
                  <Search size={12} />
                  Scan & Add Coins
                </button>
                <button
                  onClick={() => setActiveSection('assets')}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary/15 text-primary text-xs font-bold hover:bg-primary/25 transition-all"
                >
                  <Coins size={12} />
                  Manage Assets
                </button>
              </div>
            </div>

            {/* Auto/Manual Toggle */}
            <div className="glass-card rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold text-foreground">Market Mode</h3>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Auto = Real Binance prices • Manual = Admin-controlled
                  </p>
                </div>
                <button
                  onClick={() => onMarketModeChange(marketMode === 'auto' ? 'manual' : 'auto')}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all ${
                    marketMode === 'auto'
                      ? 'bg-trading-green/15 text-trading-green neon-border-green'
                      : 'bg-trading-gold/15 text-trading-gold border border-trading-gold/25'
                  }`}
                >
                  {marketMode === 'auto' ? <ToggleLeft size={18} /> : <ToggleRight size={18} />}
                  {marketMode === 'auto' ? 'AUTO' : 'MANUAL'}
                </button>
              </div>

              {marketMode === 'auto' && (
                <div className="bg-trading-green/5 rounded-lg p-3 text-xs text-trading-green flex items-center gap-2">
                  <Wifi size={14} /> Chart follows real Binance market prices
                </div>
              )}
            </div>

            {/* Force direction controls (only in manual mode) */}
            {marketMode === 'manual' && (
              <div className="glass-card rounded-xl p-5">
                <h3 className="font-bold text-foreground mb-1">Price Direction Control</h3>
                <p className="text-xs text-muted-foreground mb-4">Force the next candle movement for platform profit management.</p>

                <div className="space-y-3">
                  <button
                    onClick={() => onForceDirection(forcedDirection === 'up' ? null : 'up')}
                    className={`w-full py-4 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all ${
                      forcedDirection === 'up'
                        ? 'gradient-green-btn text-primary-foreground glow-green'
                        : 'bg-secondary text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <TrendingUp size={18} />
                    Force UP {forcedDirection === 'up' && '(ACTIVE)'}
                  </button>
                  <button
                    onClick={() => onForceDirection(forcedDirection === 'down' ? null : 'down')}
                    className={`w-full py-4 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all ${
                      forcedDirection === 'down'
                        ? 'gradient-red-btn text-destructive-foreground glow-red'
                        : 'bg-secondary text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <TrendingDown size={18} />
                    Force DOWN {forcedDirection === 'down' && '(ACTIVE)'}
                  </button>
                  {forcedDirection && (
                    <button
                      onClick={() => onForceDirection(null)}
                      className="w-full py-3 rounded-xl text-xs font-semibold text-muted-foreground bg-secondary/50 hover:text-foreground transition-all"
                    >
                      Reset to Neutral
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Analytics */}
        {activeSection === 'analytics' && (
          <div className="space-y-6">
            {/* Profit vs Losses Chart */}
            <div className="glass-card rounded-xl p-5">
              <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
                <BarChart3 size={16} className="text-trading-gold" />
                Today's Profit vs User Losses
              </h3>
              <div className="space-y-2">
                {profitData.map((d, i) => {
                  const maxVal = Math.max(...profitData.map(p => Math.max(p.profit, p.losses)));
                  return (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-[10px] font-mono text-muted-foreground w-12">{d.hour}</span>
                      <div className="flex-1 flex gap-1">
                        <div className="flex-1 relative h-5">
                          <div
                            className="absolute left-0 top-0 h-full bg-trading-green/30 rounded-r"
                            style={{ width: `${(d.profit / maxVal) * 100}%` }}
                          >
                            <span className="absolute right-1 top-0.5 text-[9px] font-mono text-trading-green font-bold">
                              +${d.profit}
                            </span>
                          </div>
                        </div>
                        <div className="flex-1 relative h-5">
                          <div
                            className="absolute left-0 top-0 h-full bg-trading-red/20 rounded-r"
                            style={{ width: `${(d.losses / maxVal) * 100}%` }}
                          >
                            <span className="absolute right-1 top-0.5 text-[9px] font-mono text-trading-red font-bold">
                              -${d.losses}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex gap-4 mt-3 text-[10px]">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-trading-green/30" /> Platform Profit</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-trading-red/20" /> User Losses</span>
              </div>
            </div>

            {/* Top Winners & Losers */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="glass-card rounded-xl p-4">
                <h4 className="font-bold text-sm text-foreground mb-3 flex items-center gap-2">
                  <TrendingUp size={14} className="text-trading-green" />
                  Top 10 Winners
                </h4>
                <div className="space-y-1.5">
                  {topWinners.map((u, i) => (
                    <div key={u.id} className="flex items-center justify-between py-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-muted-foreground w-5">#{i+1}</span>
                        <span className="text-xs font-semibold text-foreground">{u.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-mono text-trading-green font-bold">
                          {((u.winCount / Math.max(u.trades, 1)) * 100).toFixed(0)}% WR
                        </span>
                        <span className="text-[10px] text-muted-foreground ml-2">{u.winCount}W</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card rounded-xl p-4">
                <h4 className="font-bold text-sm text-foreground mb-3 flex items-center gap-2">
                  <TrendingDown size={14} className="text-trading-red" />
                  Top 10 Losers
                </h4>
                <div className="space-y-1.5">
                  {topLosers.map((u, i) => (
                    <div key={u.id} className="flex items-center justify-between py-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-muted-foreground w-5">#{i+1}</span>
                        <span className="text-xs font-semibold text-foreground">{u.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-mono text-trading-red font-bold">
                          {((u.lossCount / Math.max(u.trades, 1)) * 100).toFixed(0)}% LR
                        </span>
                        <span className="text-[10px] text-muted-foreground ml-2">{u.lossCount}L</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Asset Management */}
        {activeSection === 'assets' && managedAssets && onAddAsset && onUpdateAsset && onRemoveAsset && onToggleAssetActive && (
          <AdminAssetManager
            assets={managedAssets}
            onAdd={onAddAsset}
            onUpdate={onUpdateAsset}
            onRemove={onRemoveAsset}
            onToggleActive={onToggleAssetActive}
          />
        )}

        {/* Deposit Requests Desk */}
        {activeSection === 'deposits' && depositRequests && onApproveDeposit && onRejectDeposit && (
          <AdminDepositDesk
            deposits={depositRequests}
            onApprove={onApproveDeposit}
            onReject={onRejectDeposit}
          />
        )}

        {/* Risk & Exchange Rate */}
        {activeSection === 'risk' && onRiskChange && onExchangeRateChange && (
          <div className="max-w-lg">
            <RiskManager
              riskLevel={riskLevel}
              onRiskChange={onRiskChange}
              exchangeRate={exchangeRate}
              onExchangeRateChange={onExchangeRateChange}
              usdtPrice={93.5}
              onUsdtPriceChange={() => {}}
              trxPrice={0.27}
              onTrxPriceChange={() => {}}
            />
          </div>
        )}
        {/* Links & Social */}
        {activeSection === 'links' && platformLinks && onPlatformLinksChange && (
          <div className="max-w-lg space-y-4">
            <div className="glass-card rounded-xl p-5 space-y-4">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                <Link2 size={16} className="text-primary" /> Platform Links
              </h3>
              <p className="text-[10px] text-muted-foreground">These links appear on Support and Join Us pages for all users.</p>
              
              {[
                { key: 'telegramChannel' as const, label: 'Telegram Channel', placeholder: 'https://t.me/yourchannel' },
                { key: 'telegramGroup' as const, label: 'Telegram Group', placeholder: 'https://t.me/yourgroup' },
                { key: 'telegramSupport' as const, label: 'Telegram Support', placeholder: 'https://t.me/yoursupport' },
                { key: 'emailSupport' as const, label: 'Support Email', placeholder: 'support@example.com' },
                { key: 'apkUrl' as const, label: 'APK Download URL', placeholder: 'https://example.com/app.apk' },
              ].map(field => (
                <div key={field.key} className="space-y-1">
                  <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em]">{field.label}</label>
                  <input
                    type="text"
                    value={platformLinks[field.key]}
                    onChange={e => onPlatformLinksChange({ ...platformLinks, [field.key]: e.target.value })}
                    placeholder={field.placeholder}
                    className="w-full h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
