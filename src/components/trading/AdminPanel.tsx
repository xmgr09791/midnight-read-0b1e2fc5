import { X } from 'lucide-react';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  forcedDirection: 'up' | 'down' | null;
  onForceDirection: (dir: 'up' | 'down' | null) => void;
}

export function AdminPanel({ isOpen, onClose, forcedDirection, onForceDirection }: AdminPanelProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" />
      <div className="relative bg-card border border-border rounded-2xl p-6 w-80 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-foreground">Admin Override</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={18} />
          </button>
        </div>

        <p className="text-xs text-muted-foreground mb-4">Force the next price movement direction for testing.</p>

        <div className="space-y-2">
          <button
            onClick={() => onForceDirection(forcedDirection === 'up' ? null : 'up')}
            className={`w-full py-3 rounded-lg font-semibold text-sm transition-all ${
              forcedDirection === 'up'
                ? 'bg-trading-green text-primary-foreground glow-green'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            ▲ Force UP {forcedDirection === 'up' && '(Active)'}
          </button>
          <button
            onClick={() => onForceDirection(forcedDirection === 'down' ? null : 'down')}
            className={`w-full py-3 rounded-lg font-semibold text-sm transition-all ${
              forcedDirection === 'down'
                ? 'bg-trading-red text-destructive-foreground glow-red'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            ▼ Force DOWN {forcedDirection === 'down' && '(Active)'}
          </button>
          {forcedDirection && (
            <button
              onClick={() => onForceDirection(null)}
              className="w-full py-2 rounded-lg text-xs text-muted-foreground hover:text-foreground bg-secondary/50 transition-colors"
            >
              Reset to Normal
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
