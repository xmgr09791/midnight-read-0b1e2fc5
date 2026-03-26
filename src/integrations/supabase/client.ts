import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://lnohcrdoviepkndmtbny.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxub2hjcmRvdmllcGtuZG10Ym55Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyODQ5ODksImV4cCI6MjA4Nzg2MDk4OX0.mwrrKkF6hRMjMverBryoBWMHvwwUq7JON-RlFVDxN1Q";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
