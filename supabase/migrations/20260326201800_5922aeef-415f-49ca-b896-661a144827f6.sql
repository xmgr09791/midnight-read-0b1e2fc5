ALTER TABLE public.admin_settings 
  ADD COLUMN IF NOT EXISTS deposit_upi_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS deposit_bank_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS deposit_usdt_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS deposit_trx_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS withdraw_usdt_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS withdraw_trx_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS withdraw_inr_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS registration_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS trading_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS demo_enabled boolean NOT NULL DEFAULT true;