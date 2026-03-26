import { Coins } from 'lucide-react';
import { AdminAssetManager } from '@/components/trading/AdminAssetManager';
import type { ManagedAsset } from '@/hooks/useAssetManager';

interface AdminAssetsPageProps {
  assets: ManagedAsset[];
  onAdd: (asset: Omit<ManagedAsset, 'id'>) => void;
  onUpdate: (id: string, updates: Partial<ManagedAsset>) => void;
  onRemove: (id: string) => void;
  onToggleActive: (id: string) => void;
}

export default function AdminAssetsPage({ assets, onAdd, onUpdate, onRemove, onToggleActive }: AdminAssetsPageProps) {
  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Coins size={24} className="text-primary" />
          <h1 className="text-xl font-extrabold text-foreground">Asset Management</h1>
        </div>
        <AdminAssetManager assets={assets} onAdd={onAdd} onUpdate={onUpdate} onRemove={onRemove} onToggleActive={onToggleActive} />
      </div>
    </div>
  );
}
