import { useState } from 'react';
import { X, Mail, Lock, User, Eye, EyeOff, TrendingUp, Loader2, CheckSquare, Square, ArrowRight } from 'lucide-react';
import { lovable } from '@/integrations/lovable/index';
import { useNavigate } from 'react-router-dom';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (email: string, password: string) => Promise<boolean>;
  onRegister: (name: string, email: string, password: string) => Promise<boolean>;
  logoUrl?: string;
  siteName?: string;
  googleLoginEnabled?: boolean;
  appleLoginEnabled?: boolean;
}

export function AuthModal({ isOpen, onClose, onLogin, onRegister, logoUrl, siteName = 'TradePro', googleLoginEnabled = false, appleLoginEnabled = false }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    try {
      if (mode === 'login') {
        await onLogin(email, password);
      } else {
        if (!name) { setLoading(false); return; }
        await onRegister(name, email, password);
      }
    } finally {
      setLoading(false);
    }
  };

  const isRegisterDisabled = mode === 'register' && (!agreed || !ageConfirmed);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-[400px] rounded-2xl overflow-hidden animate-scale-in shadow-2xl shadow-primary/20">
        {/* Header gradient */}
        <div className="relative bg-gradient-to-br from-primary/20 via-background to-background p-6 pb-4">
          <button onClick={onClose} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-all">
            <X size={16} />
          </button>

          <div className="flex items-center gap-3 mb-1">
            <div className="w-11 h-11 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30 overflow-hidden">
              {logoUrl ? (
                <img src={logoUrl} alt={siteName} className="w-7 h-7 object-contain" />
              ) : (
                <TrendingUp size={20} className="text-primary-foreground" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-foreground leading-tight">
                {mode === 'login' ? 'Welcome Back' : 'Get Started'}
              </h2>
              <p className="text-xs text-muted-foreground">
                {mode === 'login' ? `Sign in to ${siteName}` : `Join ${siteName} today`}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="bg-card border border-border/50 border-t-0 rounded-b-2xl p-5 pt-4">
          {/* Tab switcher */}
          <div className="flex bg-muted/50 rounded-xl p-1 mb-4">
            <button
              type="button"
              onClick={() => { setMode('login'); setName(''); setAgreed(false); setAgeConfirmed(false); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${mode === 'login' ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${mode === 'register' ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'register' && (
              <div className="relative group">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full h-11 bg-muted/40 border border-border/60 rounded-xl pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all"
                />
              </div>
            )}

            <div className="relative group">
              <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full h-11 bg-muted/40 border border-border/60 rounded-xl pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all"
              />
            </div>

            <div className="relative group">
              <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Password (min 6 chars)"
                className="w-full h-11 bg-muted/40 border border-border/60 rounded-xl pl-10 pr-10 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all"
              />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>

            {mode === 'register' && (
              <div className="space-y-2 pt-1">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <button type="button" onClick={() => setAgeConfirmed(!ageConfirmed)} className="mt-0.5 shrink-0">
                    {ageConfirmed
                      ? <CheckSquare size={17} className="text-primary" />
                      : <Square size={17} className="text-muted-foreground/60" />}
                  </button>
                  <span className="text-[11px] text-muted-foreground leading-relaxed">
                    I confirm that I am <strong className="text-foreground">18 years or older</strong>
                  </span>
                </label>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <button type="button" onClick={() => setAgreed(!agreed)} className="mt-0.5 shrink-0">
                    {agreed
                      ? <CheckSquare size={17} className="text-primary" />
                      : <Square size={17} className="text-muted-foreground/60" />}
                  </button>
                  <span className="text-[11px] text-muted-foreground leading-relaxed">
                    I agree to the{' '}
                    <button type="button" onClick={() => { onClose(); navigate('/terms'); }} className="text-primary font-semibold hover:underline">Terms</button>
                    {' & '}
                    <button type="button" onClick={() => { onClose(); navigate('/privacy'); }} className="text-primary font-semibold hover:underline">Privacy Policy</button>
                  </span>
                </label>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || isRegisterDisabled}
              className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-primary/25 mt-1"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {(googleLoginEnabled || appleLoginEnabled) && (
            <>
              {/* Divider */}
              <div className="relative my-4 flex items-center gap-3">
                <div className="flex-1 h-px bg-border/60" />
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">or continue with</span>
                <div className="flex-1 h-px bg-border/60" />
              </div>

              <div className="space-y-2">
                {/* Google Sign In */}
                {googleLoginEnabled && (
                  <button
                    type="button"
                    onClick={async () => {
                      setLoading(true);
                      try {
                        await lovable.auth.signInWithOAuth('google', {
                          redirect_uri: window.location.origin,
                        });
                      } finally {
                        setLoading(false);
                      }
                    }}
                    disabled={loading}
                    className="w-full h-11 rounded-xl bg-muted/40 border border-border/60 text-foreground font-medium text-sm hover:bg-muted transition-all disabled:opacity-50 flex items-center justify-center gap-2.5"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    Google
                  </button>
                )}

                {/* Apple Sign In */}
                {appleLoginEnabled && (
                  <button
                    type="button"
                    onClick={async () => {
                      setLoading(true);
                      try {
                        await lovable.auth.signInWithOAuth('apple', {
                          redirect_uri: window.location.origin,
                        });
                      } finally {
                        setLoading(false);
                      }
                    }}
                    disabled={loading}
                    className="w-full h-11 rounded-xl bg-muted/40 border border-border/60 text-foreground font-medium text-sm hover:bg-muted transition-all disabled:opacity-50 flex items-center justify-center gap-2.5"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                    </svg>
                    Apple
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
