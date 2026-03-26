import { useEffect, useRef, useCallback, useState } from 'react';
import { toast } from '@/hooks/use-toast';

const FAKE_NAMES = [
  'Alex_T', 'CryptoKing', 'Trader99', 'BitWolf', 'NeonBull', 'ProX', 'MoonShot',
  'DiamondH', 'RocketMan', 'SilverFox', 'GoldMiner', 'SharkFin', 'ThunderX',
  'StormR', 'IronBull', 'SwiftTrade', 'DarkKnight', 'PulseFX', 'VortexPro',
  'ZenTrader', 'AlphaOne', 'OmegaFX', 'TurboX', 'FlashBet', 'PhoenixR',
  'ShadowFX', 'CyberTrade', 'NovaStar', 'TitanX', 'BlazeR', 'CobraFX',
  'ViperTrade', 'HawkEye', 'WolfPack', 'LionHeart', 'DragonFX', 'StealthX',
  'MatrixPro', 'QuantumFX', 'NexusTrade', 'SparkR', 'BoltFX', 'EdgePro',
];

const ASSETS = ['BTC/USD', 'ETH/USD', 'TRX/USD', 'EUR/USD', 'GOLD', 'SOL/USD', 'BNB/USD', 'XRP/USD', 'DOGE/USD'];
const AMOUNTS = [10, 25, 50, 100, 150, 200, 250, 500, 1000, 2000, 5000];

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function useLiveActivity(enabled: boolean = true) {
  const [onlineUsers, setOnlineUsers] = useState(5247);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();
  const toastIntervalRef = useRef<ReturnType<typeof setInterval>>();

  // Fluctuate online user count
  useEffect(() => {
    if (!enabled) return;
    intervalRef.current = setInterval(() => {
      setOnlineUsers(prev => {
        const delta = Math.floor(Math.random() * 40) - 18; // slight upward bias
        return Math.max(4800, Math.min(6200, prev + delta));
      });
    }, 3000);
    return () => clearInterval(intervalRef.current);
  }, [enabled]);

  // Toast notifications disabled

  return { onlineUsers };
}
