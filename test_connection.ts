import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const url = process.env.VITE_SUPABASE_URL || '';
const key = process.env.VITE_SUPABASE_ANON_KEY || '';

if (!url || !key) {
  console.error("❌ Variables Supabase belum diset di .env");
  process.exit(1);
}

const supabase = createClient(url, key);

async function testConnection() {
  console.log('🔄 Mencoba koneksi ke Supabase...');
  console.log(`URL: ${url}`);
  
  try {
    // Kita cek akses ke tabel base_prices yang sudah dibuat schema-nya
    const { data, error } = await supabase
      .from('base_prices')
      .select('*')
      .limit(1);

    if (error) {
      console.error('❌ Gagal terhubung atau query error:', error.message);
      if (error.code === '42P01') {
         console.log('💡 Note: Database belum memiliki tabel "base_prices". Silakan copy-paste isi file "supabase_schema.sql" ke Supabase SQL Editor.');
      }
    } else {
      console.log('✅ Berhasil terhubung ke Supabase!');
      console.log('📦 Data di base_prices:', data);
    }
  } catch (err: any) {
    console.error('❌ Exception:', err.message);
  }
}

testConnection();
