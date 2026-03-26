import { TrendingUp, LogIn } from 'lucide-react';

interface GuestBannerProps {
  onLoginClick: () => void;
}

export function GuestBanner({ onLoginClick }: GuestBannerProps) {
  return (
    <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b border-primary/15 px-4 py-2 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <TrendingUp size={14} className="text-primary" />
        <span className="text-xs font-semibold text-foreground">
          Trade for real and earn up to <span className="text-primary font-bold">90% profit!</span>
        </span>
      </div>
      <button
        onClick={onLoginClick}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-[10px] font-bold hover:brightness-110 transition-all"
      >
        <LogIn size={12} />
        Login Now
      </button>
    </div>
  );
}
