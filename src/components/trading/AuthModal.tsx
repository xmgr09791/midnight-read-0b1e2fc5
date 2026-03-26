import { useState } from 'react';
import { X, Mail, Lock, User, Eye, EyeOff, TrendingUp, Loader2, CheckSquare, Square } from 'lucide-react';
import { lovable } from '@/integrations/lovable/index';
import { useNavigate } from 'react-router-dom';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (email: string, password: string) => Promise<boolean>;
  onRegister: (name: string, email: string, password: string) => Promise<boolean>;
}

export function AuthModal({ isOpen, onClose, onLogin, onRegister }: AuthModalProps) {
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm glass-card rounded-2xl p-6 animate-scale-in neon-border-green">
        <button onClick={onClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
          <X size={18} />
        </button>

        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-primary mx-auto flex items-center justify-center mb-3">
            <TrendingUp size={24} className="text-primary-foreground" />
          </div>
          <h2 className="text-lg font-extrabold text-foreground">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            {mode === 'login' ? 'Login to trade with real money' : 'Start trading and earning today'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <div className="relative">
              <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full h-11 bg-secondary border border-border rounded-xl pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </div>
          )}

          <div className="relative">
            <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full h-11 bg-secondary border border-border rounded-xl pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50"
            />
          </div>

          <div className="relative">
            <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Password (min 6 chars)"
              className="w-full h-11 bg-secondary border border-border rounded-xl pl-10 pr-10 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50"
            />
            <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>

          {mode === 'register' && (
            <label className="flex items-start gap-2.5 cursor-pointer py-1">
              <button type="button" onClick={() => setAgeConfirmed(!ageConfirmed)} className="mt-0.5 shrink-0">
                {ageConfirmed ? (
                  <CheckSquare size={18} className="text-primary" />
                ) : (
                  <Square size={18} className="text-muted-foreground" />
                )}
              </button>
              <span className="text-[11px] text-muted-foreground leading-relaxed">
                I confirm that I am <strong className="text-foreground">18 years or older</strong>
              </span>
            </label>
            <label className="flex items-start gap-2.5 cursor-pointer py-1">
              <button type="button" onClick={() => setAgreed(!agreed)} className="mt-0.5 shrink-0">
                {agreed ? (
                  <CheckSquare size={18} className="text-primary" />
                ) : (
                  <Square size={18} className="text-muted-foreground" />
                )}
              </button>
              <span className="text-[11px] text-muted-foreground leading-relaxed">
                I agree to the{' '}
                <button type="button" onClick={() => { onClose(); navigate('/terms'); }} className="text-primary font-semibold hover:underline">Terms & Conditions</button>
                {' '}and{' '}
                <button type="button" onClick={() => { onClose(); navigate('/privacy'); }} className="text-primary font-semibold hover:underline">Privacy Policy</button>
              </span>
            </label>
          )}

          <button
            type="submit"
            disabled={loading || (mode === 'register' && (!agreed || !ageConfirmed))}
            className="w-full h-12 rounded-xl gradient-green-btn text-primary-foreground font-bold text-sm glow-green hover:brightness-110 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {mode === 'login' ? 'Login' : 'Create Account'}
          </button>
        </form>

        <div className="relative my-4 flex items-center gap-3">
          <div className="flex-1 h-px bg-border" />
          <span className="text-xs text-muted-foreground">or</span>
          <div className="flex-1 h-px bg-border" />
        </div>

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
          className="w-full h-12 rounded-xl bg-secondary border border-border text-foreground font-semibold text-sm hover:bg-accent transition-all disabled:opacity-60 flex items-center justify-center gap-3"
        >
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Continue with Google
        </button>

        <div className="mt-4 text-center">
          <button
            onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setName(''); setAgreed(false); setAgeConfirmed(false); }}
            className="text-xs text-muted-foreground hover:text-primary transition-colors"
          >
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <span className="font-bold text-primary">{mode === 'login' ? 'Sign Up' : 'Login'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
