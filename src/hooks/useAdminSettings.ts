import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface AdminSettings {
  site_name: string;
  logo_url: string;
  favicon_url: string;
  upi_id: string;
  upi_qr_url: string;
  usdt_address: string;
  usdt_network: string;
  trx_address: string;
  bank_name: string;
  bank_account_number: string;
  bank_ifsc: string;
  bank_holder_name: string;
  gift_amount: number;
  gift_enabled: boolean;
  telegram_channel: string;
  telegram_group: string;
  telegram_support: string;
  email_support: string;
  apk_url: string;
  telegram_bot_token: string;
  telegram_chat_id: string;
  exchange_rate: number;
  risk_level: string;
  usdt_price: number;
  trx_price: number;
  tds_percentage: number;
  deposit_upi_enabled: boolean;
  deposit_bank_enabled: boolean;
  deposit_usdt_enabled: boolean;
  deposit_trx_enabled: boolean;
  withdraw_usdt_enabled: boolean;
  withdraw_trx_enabled: boolean;
  withdraw_inr_enabled: boolean;
  registration_enabled: boolean;
  trading_enabled: boolean;
  demo_enabled: boolean;
  google_login_enabled: boolean;
  apple_login_enabled: boolean;
}

const DEFAULT_SETTINGS: AdminSettings = {
  site_name: 'TradePro',
  logo_url: '',
  favicon_url: '',
  upi_id: 'trading@ybl',
  upi_qr_url: '',
  usdt_address: 'TXrQ3aKNfBh7zWRvME5a9Vdc3jMBgRCvS7',
  usdt_network: 'TRC20',
  trx_address: 'TRx7NwK4bJ2FgKLm8Vdc3jMBgRCvS7qP',
  bank_name: '',
  bank_account_number: '',
  bank_ifsc: '',
  bank_holder_name: '',
  gift_amount: 0,
  gift_enabled: false,
  telegram_channel: '',
  telegram_group: '',
  telegram_support: '',
  email_support: 'support@glowtrade.com',
  apk_url: '',
  telegram_bot_token: '',
  telegram_chat_id: '',
  exchange_rate: 92,
  risk_level: 'medium',
  usdt_price: 93.5,
  trx_price: 0.27,
  tds_percentage: 5,
  deposit_upi_enabled: true,
  deposit_bank_enabled: true,
  deposit_usdt_enabled: true,
  deposit_trx_enabled: true,
  withdraw_usdt_enabled: true,
  withdraw_trx_enabled: true,
  withdraw_inr_enabled: true,
  registration_enabled: true,
  trading_enabled: true,
  demo_enabled: true,
  google_login_enabled: false,
  apple_login_enabled: false,
};

export function useAdminSettings() {
  const [settings, setSettings] = useState<AdminSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    const { data, error } = await (supabase as any)
      .from('admin_settings')
      .select('*')
      .eq('id', 1)
      .single();

    if (data && !error) {
      setSettings({
        site_name: data.site_name || DEFAULT_SETTINGS.site_name,
        logo_url: data.logo_url || '',
        favicon_url: data.favicon_url || '',
        upi_id: data.upi_id || DEFAULT_SETTINGS.upi_id,
        upi_qr_url: data.upi_qr_url || '',
        usdt_address: data.usdt_address || DEFAULT_SETTINGS.usdt_address,
        usdt_network: data.usdt_network || DEFAULT_SETTINGS.usdt_network,
        trx_address: data.trx_address || DEFAULT_SETTINGS.trx_address,
        bank_name: data.bank_name || '',
        bank_account_number: data.bank_account_number || '',
        bank_ifsc: data.bank_ifsc || '',
        bank_holder_name: data.bank_holder_name || '',
        gift_amount: Number(data.gift_amount) || 0,
        gift_enabled: !!data.gift_enabled,
        telegram_channel: data.telegram_channel || '',
        telegram_group: data.telegram_group || '',
        telegram_support: data.telegram_support || '',
        email_support: data.email_support || DEFAULT_SETTINGS.email_support,
        apk_url: data.apk_url || '',
        telegram_bot_token: data.telegram_bot_token || '',
        telegram_chat_id: data.telegram_chat_id || '',
        exchange_rate: Number(data.exchange_rate) || 92,
        risk_level: data.risk_level || 'medium',
        usdt_price: Number(data.usdt_price) || 93.5,
        trx_price: Number(data.trx_price) || 0.27,
        tds_percentage: Number(data.tds_percentage) ?? 5,
        deposit_upi_enabled: data.deposit_upi_enabled ?? true,
        deposit_bank_enabled: data.deposit_bank_enabled ?? true,
        deposit_usdt_enabled: data.deposit_usdt_enabled ?? true,
        deposit_trx_enabled: data.deposit_trx_enabled ?? true,
        withdraw_usdt_enabled: data.withdraw_usdt_enabled ?? true,
        withdraw_trx_enabled: data.withdraw_trx_enabled ?? true,
        withdraw_inr_enabled: data.withdraw_inr_enabled ?? true,
        registration_enabled: data.registration_enabled ?? true,
        trading_enabled: data.trading_enabled ?? true,
        demo_enabled: data.demo_enabled ?? true,
        google_login_enabled: data.google_login_enabled ?? false,
        apple_login_enabled: data.apple_login_enabled ?? false,
      });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const updateSettings = useCallback(async (updates: Partial<AdminSettings>) => {
    const { error } = await (supabase as any)
      .from('admin_settings')
      .update(updates)
      .eq('id', 1);

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return false;
    }

    setSettings(prev => ({ ...prev, ...updates }));
    toast({ title: 'Settings Updated' });
    return true;
  }, []);

  return { settings, loading, updateSettings, refetch: fetchSettings };
}
