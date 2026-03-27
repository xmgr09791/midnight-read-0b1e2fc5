ALTER TABLE public.admin_settings 
ADD COLUMN site_name text NOT NULL DEFAULT 'TradePro',
ADD COLUMN logo_url text NOT NULL DEFAULT '',
ADD COLUMN favicon_url text NOT NULL DEFAULT '';