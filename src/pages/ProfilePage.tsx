import { ArrowLeft, User, Mail, Calendar, TrendingUp, TrendingDown, Wallet, LogOut, Shield, Lock, Download, Eye, EyeOff, FileText, BookOpen, Camera } from 'lucide-react';
import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { sendNotification } from '@/lib/notifications';
import type { Trade } from '@/hooks/useTradingState';
import defaultAvatar from '@/assets/default-avatar.png';

interface ProfilePageProps {
  user?: { id: string; name: string; email: string; avatar_url?: string | null } | null;
  isLoggedIn: boolean;
  isDemo: boolean;
  balance: number;
  realBalance: number;
  demoBalance: number;
  tradeHistory: Trade[];
  onLogout: () => void;
  onLoginClick: () => void;
  isAdmin?: boolean;
  apkUrl?: string;
  onAvatarUpdate?: (url: string) => void;
}

export default function ProfilePage({ user, isLoggedIn, isDemo, balance, realBalance, demoBalance, tradeHistory, onLogout, onLoginClick, isAdmin, apkUrl, onAvatarUpdate }: ProfilePageProps) {
  const navigate = useNavigate();
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const wins = tradeHistory.filter(t => t.status === 'won').length;
  const losses = tradeHistory.filter(t => t.status === 'lost').length;
  const totalProfit = tradeHistory.reduce((s, t) => s + (t.profit || 0), 0);
  const winRate = tradeHistory.length > 0 ? ((wins / tradeHistory.length) * 100).toFixed(1) : '0';

  const avatarUrl = user?.avatar_url || defaultAvatar;

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;

    if (!file.type.startsWith('image/')) {
      toast({ title: 'Error', description: 'Please select an image file', variant: 'destructive' });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: 'Error', description: 'Image must be less than 2MB', variant: 'destructive' });
      return;
    }

    setUploading(true);
    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const filePath = `${user.id}/avatar.${ext}`;

      // Remove old avatar if exists
      await supabase.storage.from('avatars').remove([filePath]);

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true, contentType: file.type });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const publicUrl = `${urlData.publicUrl}?t=${Date.now()}`;

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl } as any)
        .eq('id', user.id);

      if (updateError) throw updateError;

      onAvatarUpdate?.(publicUrl);
      toast({ title: 'Success', description: 'Profile picture updated!' });
    } catch (err: any) {
      toast({ title: 'Upload Failed', description: err.message || 'Could not upload image', variant: 'destructive' });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handlePasswordChange = async () => {
    if (newPassword.length < 6) {
      toast({ title: 'Error', description: 'Password must be at least 6 characters', variant: 'destructive' });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: 'Error', description: 'Passwords do not match', variant: 'destructive' });
      return;
    }
    setChangingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setChangingPassword(false);
    if (error) {
      toast({ title: 'Failed', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Password Updated', description: 'Your password has been changed successfully.' });
      sendNotification('password_change', user?.email, user?.name);
      setShowPasswordChange(false);
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="glass-card rounded-2xl p-8 max-w-sm w-full text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-primary/15 flex items-center justify-center mx-auto">
            <User size={28} className="text-primary" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Login Required</h2>
          <p className="text-sm text-muted-foreground">Login to view your profile and trading stats</p>
          <button onClick={onLoginClick} className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-bold text-sm glow-green hover:brightness-110 transition-all">
            Login / Sign Up
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
      <div className="max-w-lg mx-auto space-y-5">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/')} className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-all">
            <ArrowLeft size={18} />
          </button>
          <h1 className="text-lg font-bold text-foreground">My Profile</h1>
        </div>

        {/* User card */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center gap-4">
            {/* Avatar with upload */}
            <div className="relative group">
              <img
                src={avatarUrl}
                alt="Profile"
                className="w-16 h-16 rounded-2xl object-cover bg-secondary"
                width={64}
                height={64}
                onError={(e) => { (e.target as HTMLImageElement).src = defaultAvatar; }}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="absolute inset-0 rounded-2xl bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                {uploading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Camera size={20} className="text-white" />
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-foreground">{user?.name}</h2>
                {isAdmin && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-trading-gold/15 text-trading-gold flex items-center gap-0.5">
                    <Shield size={8} /> ADMIN
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                <Mail size={12} />
                {user?.email}
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mt-0.5">
                <Calendar size={10} />
                Member since today
              </div>
            </div>
          </div>
        </div>

        {/* Balances */}
        <div className="grid grid-cols-2 gap-3">
          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
              <Wallet size={10} className="text-trading-green" /> Real Balance
            </div>
            <p className="text-xl font-extrabold font-mono text-foreground">${realBalance.toFixed(2)}</p>
          </div>
          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
              <Wallet size={10} className="text-accent" /> Demo Balance
            </div>
            <p className="text-xl font-extrabold font-mono text-foreground">${demoBalance.toFixed(2)}</p>
          </div>
        </div>

        {/* Trade Stats */}
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <h3 className="font-bold text-sm text-foreground">Trading Statistics</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-secondary rounded-xl p-3 text-center">
              <p className="text-[10px] text-muted-foreground uppercase">Total Trades</p>
              <p className="text-2xl font-extrabold font-mono text-foreground">{tradeHistory.length}</p>
            </div>
            <div className="bg-secondary rounded-xl p-3 text-center">
              <p className="text-[10px] text-muted-foreground uppercase">Win Rate</p>
              <p className="text-2xl font-extrabold font-mono text-trading-green">{winRate}%</p>
            </div>
            <div className="bg-secondary rounded-xl p-3 text-center">
              <p className="text-[10px] text-muted-foreground uppercase flex items-center justify-center gap-1"><TrendingUp size={10} className="text-trading-green" /> Wins</p>
              <p className="text-2xl font-extrabold font-mono text-trading-green">{wins}</p>
            </div>
            <div className="bg-secondary rounded-xl p-3 text-center">
              <p className="text-[10px] text-muted-foreground uppercase flex items-center justify-center gap-1"><TrendingDown size={10} className="text-trading-red" /> Losses</p>
              <p className="text-2xl font-extrabold font-mono text-trading-red">{losses}</p>
            </div>
          </div>
          <div className="bg-secondary rounded-xl p-3 text-center">
            <p className="text-[10px] text-muted-foreground uppercase">Total P&L</p>
            <p className={`text-2xl font-extrabold font-mono ${totalProfit >= 0 ? 'text-trading-green' : 'text-trading-red'}`}>
              {totalProfit >= 0 ? '+' : ''}${totalProfit.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Change Password */}
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <button
            onClick={() => setShowPasswordChange(!showPasswordChange)}
            className="w-full flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <Lock size={16} className="text-primary" />
              <span className="font-bold text-sm text-foreground">Change Password</span>
            </div>
            <span className="text-xs text-muted-foreground">{showPasswordChange ? '▲' : '▼'}</span>
          </button>

          {showPasswordChange && (
            <div className="space-y-3 pt-2">
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="New Password"
                  className="w-full h-10 bg-secondary border border-border rounded-lg px-3 pr-10 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50"
                />
                <button onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              <input
                type={showPass ? 'text' : 'password'}
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Confirm Password"
                className="w-full h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
              <button
                onClick={handlePasswordChange}
                disabled={changingPassword}
                className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm glow-green hover:brightness-110 transition-all disabled:opacity-50"
              >
                {changingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          )}
        </div>

        {/* APK Download */}
        <button
          onClick={() => {
            const url = apkUrl || '#';
            if (url === '#') {
              toast({ title: 'Coming Soon', description: 'APK download will be available soon.' });
            } else {
              window.open(url, '_blank');
            }
          }}
          className="w-full py-3 rounded-xl bg-primary/10 border border-primary/20 text-primary font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary/20 transition-all"
        >
          <Download size={16} />
          Download APK
        </button>

        {/* Legal & Help Links */}
        <div className="glass-card rounded-xl p-4 space-y-2">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-2">Legal & Help</p>
          {[
            { path: '/guide', label: 'User Guide', icon: BookOpen, color: 'text-trading-gold' },
            { path: '/terms', label: 'Terms & Conditions', icon: FileText, color: 'text-primary' },
            { path: '/privacy', label: 'Privacy Policy', icon: Shield, color: 'text-trading-cyan' },
          ].map(item => (
            <button key={item.path} onClick={() => navigate(item.path)}
              className="w-full flex items-center gap-3 py-2.5 px-3 rounded-lg hover:bg-secondary/50 transition-all text-left">
              <item.icon size={16} className={item.color} />
              <span className="text-sm font-semibold text-foreground">{item.label}</span>
            </button>
          ))}
        </div>

        {/* Logout */}
        <button
          onClick={onLogout}
          className="w-full py-3 rounded-xl bg-secondary border border-border text-foreground font-bold text-sm flex items-center justify-center gap-2 hover:bg-secondary/80 transition-all"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </div>
  );
}
