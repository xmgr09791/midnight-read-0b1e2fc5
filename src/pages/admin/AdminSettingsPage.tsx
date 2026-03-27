import { Settings, IndianRupee, Coins, Zap, Building2, Gift, Send, Link2, Download, Bot, DollarSign, Percent, ToggleLeft, Power, Image, Type, Globe } from 'lucide-react';
import { useState, useEffect } from 'react';
import type { AdminSettings } from '@/hooks/useAdminSettings';

interface AdminSettingsPageProps {
  settings: AdminSettings;
  onUpdate: (updates: Partial<AdminSettings>) => Promise<boolean>;
}

export default function AdminSettingsPage({ settings, onUpdate }: AdminSettingsPageProps) {
  const [form, setForm] = useState<AdminSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    await onUpdate(form);
    setSaving(false);
  };

  const updateField = (key: keyof AdminSettings, value: any) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Settings size={24} className="text-trading-gold" />
          <h1 className="text-xl font-extrabold text-foreground">Platform Settings</h1>
        </div>

        {/* Branding */}
        <div className="glass-card rounded-xl p-5 space-y-4">
          <h3 className="font-bold text-foreground flex items-center gap-2">
            <Globe size={16} className="text-primary" /> Branding & Identity
          </h3>
          <p className="text-[10px] text-muted-foreground">Site name, logo, and favicon that appear across the entire platform.</p>
          <div className="grid gap-3">
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block flex items-center gap-1"><Type size={10} /> Site Name</label>
              <input type="text" value={form.site_name} onChange={e => updateField('site_name', e.target.value)} placeholder="TradePro"
                className="w-full h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50" />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block flex items-center gap-1"><Image size={10} /> Logo URL</label>
              <input type="text" value={form.logo_url} onChange={e => updateField('logo_url', e.target.value)} placeholder="https://example.com/logo.png"
                className="w-full h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary/50" />
              {form.logo_url && (
                <div className="mt-2 p-2 bg-secondary rounded-lg flex items-center gap-3">
                  <img src={form.logo_url} alt="Logo preview" className="w-10 h-10 rounded-lg object-contain bg-background" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  <span className="text-[10px] text-muted-foreground">Preview</span>
                </div>
              )}
            </div>
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block flex items-center gap-1"><Image size={10} /> Favicon URL</label>
              <input type="text" value={form.favicon_url} onChange={e => updateField('favicon_url', e.target.value)} placeholder="https://example.com/favicon.png"
                className="w-full h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary/50" />
              {form.favicon_url && (
                <div className="mt-2 p-2 bg-secondary rounded-lg flex items-center gap-3">
                  <img src={form.favicon_url} alt="Favicon preview" className="w-6 h-6 rounded object-contain bg-background" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  <span className="text-[10px] text-muted-foreground">Preview</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Master On/Off Toggles */}
        <div className="glass-card rounded-xl p-5 space-y-4">
          <h3 className="font-bold text-foreground flex items-center gap-2">
            <Power size={16} className="text-primary" /> Channel & Feature Controls
          </h3>
          <p className="text-[10px] text-muted-foreground">Enable or disable deposit channels, withdrawal methods, and platform features.</p>
          
          <div className="space-y-1">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mt-2">Deposit Channels</p>
            {([
              { key: 'deposit_upi_enabled' as const, label: 'UPI Deposit', icon: '₹' },
              { key: 'deposit_bank_enabled' as const, label: 'Bank Transfer Deposit', icon: '🏦' },
              { key: 'deposit_usdt_enabled' as const, label: 'USDT Deposit', icon: '₮' },
              { key: 'deposit_trx_enabled' as const, label: 'TRX Deposit', icon: '◈' },
            ]).map(item => (
              <label key={item.key} className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-secondary/50 cursor-pointer transition-all">
                <span className="text-sm text-foreground font-semibold flex items-center gap-2">
                  <span className="text-base">{item.icon}</span> {item.label}
                </span>
                <div className={`relative w-11 h-6 rounded-full transition-all cursor-pointer ${form[item.key] ? 'bg-trading-green' : 'bg-secondary border border-border'}`}
                  onClick={() => updateField(item.key, !form[item.key])}>
                  <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-foreground transition-all ${form[item.key] ? 'left-5' : 'left-0.5'}`} />
                </div>
              </label>
            ))}
          </div>

          <div className="space-y-1 border-t border-border pt-3">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em]">Withdrawal Methods</p>
            {([
              { key: 'withdraw_usdt_enabled' as const, label: 'USDT Withdrawal', icon: '₮' },
              { key: 'withdraw_trx_enabled' as const, label: 'TRX Withdrawal', icon: '◈' },
              { key: 'withdraw_inr_enabled' as const, label: 'INR Withdrawal (UPI/Bank)', icon: '₹' },
            ]).map(item => (
              <label key={item.key} className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-secondary/50 cursor-pointer transition-all">
                <span className="text-sm text-foreground font-semibold flex items-center gap-2">
                  <span className="text-base">{item.icon}</span> {item.label}
                </span>
                <div className={`relative w-11 h-6 rounded-full transition-all cursor-pointer ${form[item.key] ? 'bg-trading-green' : 'bg-secondary border border-border'}`}
                  onClick={() => updateField(item.key, !form[item.key])}>
                  <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-foreground transition-all ${form[item.key] ? 'left-5' : 'left-0.5'}`} />
                </div>
              </label>
            ))}
          </div>

          <div className="space-y-1 border-t border-border pt-3">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em]">Platform Features</p>
            {([
              { key: 'registration_enabled' as const, label: 'User Registration', icon: '👤' },
              { key: 'trading_enabled' as const, label: 'Live Trading', icon: '📈' },
              { key: 'demo_enabled' as const, label: 'Demo Mode', icon: '🎮' },
              { key: 'google_login_enabled' as const, label: 'Google Login', icon: '🔵' },
              { key: 'apple_login_enabled' as const, label: 'Apple Login', icon: '🍎' },
            ]).map(item => (
              <label key={item.key} className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-secondary/50 cursor-pointer transition-all">
                <span className="text-sm text-foreground font-semibold flex items-center gap-2">
                  <span className="text-base">{item.icon}</span> {item.label}
                </span>
                <div className={`relative w-11 h-6 rounded-full transition-all cursor-pointer ${form[item.key] ? 'bg-trading-green' : 'bg-secondary border border-border'}`}
                  onClick={() => updateField(item.key, !form[item.key])}>
                  <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-foreground transition-all ${form[item.key] ? 'left-5' : 'left-0.5'}`} />
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* UPI Settings */}
        <div className="glass-card rounded-xl p-5 space-y-4">
          <h3 className="font-bold text-foreground flex items-center gap-2">
            <IndianRupee size={16} className="text-trading-green" /> UPI Payment
          </h3>
          <div className="grid gap-3">
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">UPI ID</label>
              <input type="text" value={form.upi_id} onChange={e => updateField('upi_id', e.target.value)}
                className="w-full h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary/50" />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">UPI QR Image URL</label>
              <input type="text" value={form.upi_qr_url} onChange={e => updateField('upi_qr_url', e.target.value)} placeholder="https://..."
                className="w-full h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary/50" />
            </div>
          </div>
        </div>

        {/* Crypto Pricing */}
        <div className="glass-card rounded-xl p-5 space-y-4">
          <h3 className="font-bold text-foreground flex items-center gap-2">
            <DollarSign size={16} className="text-trading-gold" /> Crypto Pricing (INR)
          </h3>
          <p className="text-[10px] text-muted-foreground">Set USDT and TRX prices in INR for deposit/withdrawal conversions.</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">USDT Price (₹)</label>
              <input type="number" step="0.01" value={form.usdt_price} onChange={e => updateField('usdt_price', parseFloat(e.target.value) || 0)}
                className="w-full h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary/50" />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">TRX Price (₹)</label>
              <input type="number" step="0.0001" value={form.trx_price} onChange={e => updateField('trx_price', parseFloat(e.target.value) || 0)}
                className="w-full h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary/50" />
            </div>
          </div>
        </div>

        {/* Crypto Wallets */}
        <div className="glass-card rounded-xl p-5 space-y-4">
          <h3 className="font-bold text-foreground flex items-center gap-2">
            <Coins size={16} className="text-primary" /> Crypto Wallets
          </h3>
          <div className="grid gap-3">
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">USDT Address ({form.usdt_network})</label>
              <input type="text" value={form.usdt_address} onChange={e => updateField('usdt_address', e.target.value)}
                className="w-full h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary/50" />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">USDT Network</label>
              <input type="text" value={form.usdt_network} onChange={e => updateField('usdt_network', e.target.value)}
                className="w-full h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary/50" />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block flex items-center gap-1"><Zap size={12} /> TRX Address</label>
              <input type="text" value={form.trx_address} onChange={e => updateField('trx_address', e.target.value)}
                className="w-full h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary/50" />
            </div>
          </div>
        </div>

        {/* Bank Account */}
        <div className="glass-card rounded-xl p-5 space-y-4">
          <h3 className="font-bold text-foreground flex items-center gap-2">
            <Building2 size={16} className="text-trading-cyan" /> Bank Account
          </h3>
          <div className="grid gap-3">
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">Bank Name</label>
              <input type="text" value={form.bank_name} onChange={e => updateField('bank_name', e.target.value)} placeholder="State Bank of India"
                className="w-full h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50" />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">Account Number</label>
              <input type="text" value={form.bank_account_number} onChange={e => updateField('bank_account_number', e.target.value)}
                className="w-full h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary/50" />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">IFSC Code</label>
              <input type="text" value={form.bank_ifsc} onChange={e => updateField('bank_ifsc', e.target.value)}
                className="w-full h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary/50" />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">Account Holder Name</label>
              <input type="text" value={form.bank_holder_name} onChange={e => updateField('bank_holder_name', e.target.value)}
                className="w-full h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50" />
            </div>
          </div>
        </div>

        {/* TDS on Withdrawal */}
        <div className="glass-card rounded-xl p-5 space-y-4">
          <h3 className="font-bold text-foreground flex items-center gap-2">
            <Percent size={16} className="text-trading-red" /> TDS on Withdrawals
          </h3>
          <p className="text-[10px] text-muted-foreground">Tax Deducted at Source — automatically deducted from every withdrawal.</p>
          <div className="flex items-center gap-3">
            <input type="number" step="0.1" value={form.tds_percentage} onChange={e => updateField('tds_percentage', parseFloat(e.target.value) || 0)}
              className="w-24 h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground font-mono font-bold focus:outline-none focus:ring-1 focus:ring-primary/50" />
            <span className="text-sm font-bold text-foreground">%</span>
          </div>
          <div className="text-[10px] text-muted-foreground">
            Example: $100 withdrawal → TDS ${((form.tds_percentage / 100) * 100).toFixed(2)} → User receives ${(100 - (form.tds_percentage / 100) * 100).toFixed(2)}
          </div>
        </div>

        {/* Gift / Bonus */}
        <div className="glass-card rounded-xl p-5 space-y-4">
          <h3 className="font-bold text-foreground flex items-center gap-2">
            <Gift size={16} className="text-trading-gold" /> Signup Gift / Bonus
          </h3>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.gift_enabled} onChange={e => updateField('gift_enabled', e.target.checked)}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary" />
              <span className="text-sm text-foreground font-semibold">Enable Gift</span>
            </label>
          </div>
          {form.gift_enabled && (
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">Gift Amount (USD Credits)</label>
              <input type="number" value={form.gift_amount} onChange={e => updateField('gift_amount', parseFloat(e.target.value) || 0)}
                className="w-full h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary/50" />
            </div>
          )}
        </div>

        {/* Telegram Bot */}
        <div className="glass-card rounded-xl p-5 space-y-4">
          <h3 className="font-bold text-foreground flex items-center gap-2">
            <Bot size={16} className="text-primary" /> Telegram Bot Notifications
          </h3>
          <p className="text-[10px] text-muted-foreground">Get notified on Telegram for registrations, logins, deposits, withdrawals etc.</p>
          <div className="grid gap-3">
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">Bot Token (from @BotFather)</label>
              <input type="password" value={form.telegram_bot_token} onChange={e => updateField('telegram_bot_token', e.target.value)} placeholder="123456789:ABCdefGHI..."
                className="w-full h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary/50" />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">Chat ID (group or channel)</label>
              <input type="text" value={form.telegram_chat_id} onChange={e => updateField('telegram_chat_id', e.target.value)} placeholder="-100123456789"
                className="w-full h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary/50" />
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="glass-card rounded-xl p-5 space-y-4">
          <h3 className="font-bold text-foreground flex items-center gap-2">
            <Link2 size={16} className="text-primary" /> Platform Links
          </h3>
          {[
            { key: 'telegram_channel' as const, label: 'Telegram Channel', placeholder: 'https://t.me/yourchannel', icon: Send },
            { key: 'telegram_group' as const, label: 'Telegram Group', placeholder: 'https://t.me/yourgroup', icon: Send },
            { key: 'telegram_support' as const, label: 'Telegram Support', placeholder: 'https://t.me/yoursupport', icon: Send },
            { key: 'email_support' as const, label: 'Support Email', placeholder: 'support@example.com', icon: Link2 },
            { key: 'apk_url' as const, label: 'APK Download URL', placeholder: 'https://example.com/app.apk', icon: Download },
          ].map(field => (
            <div key={field.key}>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 block">{field.label}</label>
              <input type="text" value={form[field.key] as string} onChange={e => updateField(field.key, e.target.value)} placeholder={field.placeholder}
                className="w-full h-10 bg-secondary border border-border rounded-lg px-3 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary/50" />
            </div>
          ))}
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full py-4 rounded-xl gradient-green-btn text-primary-foreground font-bold text-sm glow-green hover:brightness-110 transition-all disabled:opacity-50"
        >
          {saving ? 'Saving...' : '💾 Save All Settings'}
        </button>
      </div>
    </div>
  );
}
