
-- Admin settings table (singleton pattern)
CREATE TABLE public.admin_settings (
  id int PRIMARY KEY CHECK (id = 1),
  upi_id text NOT NULL DEFAULT 'trading@ybl',
  upi_qr_url text NOT NULL DEFAULT '',
  usdt_address text NOT NULL DEFAULT 'TXrQ3aKNfBh7zWRvME5a9Vdc3jMBgRCvS7',
  usdt_network text NOT NULL DEFAULT 'TRC20',
  trx_address text NOT NULL DEFAULT 'TRx7NwK4bJ2FgKLm8Vdc3jMBgRCvS7qP',
  bank_name text NOT NULL DEFAULT '',
  bank_account_number text NOT NULL DEFAULT '',
  bank_ifsc text NOT NULL DEFAULT '',
  bank_holder_name text NOT NULL DEFAULT '',
  gift_amount numeric NOT NULL DEFAULT 0,
  gift_enabled boolean NOT NULL DEFAULT false,
  telegram_channel text NOT NULL DEFAULT '',
  telegram_group text NOT NULL DEFAULT '',
  telegram_support text NOT NULL DEFAULT '',
  email_support text NOT NULL DEFAULT 'support@glowtrade.com',
  apk_url text NOT NULL DEFAULT '',
  telegram_bot_token text NOT NULL DEFAULT '',
  telegram_chat_id text NOT NULL DEFAULT '',
  exchange_rate numeric NOT NULL DEFAULT 92,
  risk_level text NOT NULL DEFAULT 'medium',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Seed the single row
INSERT INTO public.admin_settings (id) VALUES (1);

-- Enable RLS
ALTER TABLE public.admin_settings ENABLE ROW LEVEL SECURITY;

-- Everyone can read settings (needed for deposit page to show UPI/wallet)
CREATE POLICY "Anyone can read settings" ON public.admin_settings
  FOR SELECT TO authenticated USING (true);

-- Only admins can update
CREATE POLICY "Admins can update settings" ON public.admin_settings
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));

-- Notification log table
CREATE TABLE public.notification_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  user_email text,
  user_name text,
  details text,
  sent_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.notification_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view notifications" ON public.notification_log
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));

CREATE POLICY "Service can insert notifications" ON public.notification_log
  FOR INSERT TO authenticated WITH CHECK (true);
