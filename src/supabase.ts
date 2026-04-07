import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Kritis: Variabel environment Supabase tidak ditemukan saat build!');
}

export const supabase = createClient(supabaseUrl || 'https://empty.supabase.co', supabaseAnonKey || 'empty');
