import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = (import.meta as any)?.env?.VITE_SUPABASE_URL || 'https://ewevzdxuasmhaiarcriw.supabase.co';
const SUPABASE_ANON_KEY = (import.meta as any)?.env?.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV3ZXZ6ZHh1YXNtaGFpYXJjcml3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIwMTkwOTcsImV4cCI6MjA4NzU5NTA5N30.x5TRnTDiCy7xJEXlq1L-huf7lAmMbdttuksKSEiwR78';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
