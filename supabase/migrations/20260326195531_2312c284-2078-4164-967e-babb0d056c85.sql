
-- Fix notification_log insert policy to only allow service role inserts
DROP POLICY "Service can insert notifications" ON public.notification_log;
CREATE POLICY "Admins can insert notifications" ON public.notification_log
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));
