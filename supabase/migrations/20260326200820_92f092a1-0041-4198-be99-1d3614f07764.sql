ALTER TABLE public.admin_settings ADD COLUMN IF NOT EXISTS usdt_price numeric NOT NULL DEFAULT 93.5;
ALTER TABLE public.admin_settings ADD COLUMN IF NOT EXISTS trx_price numeric NOT NULL DEFAULT 0.27;