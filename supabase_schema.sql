-- Tabel untuk menyimpan Harga Dasar (Base Prices)
-- ID akan selalu 1 karena kita hanya butuh satu baris konfigurasi harga global.

CREATE TABLE IF NOT EXISTS base_prices (
    id smallint PRIMARY KEY DEFAULT 1,
    akrilik numeric NOT NULL DEFAULT 250,
    cutting_umum numeric NOT NULL DEFAULT 4000,
    cutting_khusus numeric NOT NULL DEFAULT 3000,
    uv_umum numeric NOT NULL DEFAULT 100,
    uv_khusus numeric NOT NULL DEFAULT 50,
    harga_plakat_finishing_dan_print numeric NOT NULL DEFAULT 350,
    harga_kaki_plakat_finishing numeric NOT NULL DEFAULT 250,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT single_row CHECK (id = 1)
);

-- Insert nilai default jika belum ada (hanya ID = 1)
INSERT INTO base_prices (id, akrilik, cutting_umum, cutting_khusus, uv_umum, uv_khusus, harga_plakat_finishing_dan_print, harga_kaki_plakat_finishing)
VALUES (1, 250, 4000, 3000, 100, 50, 350, 250)
ON CONFLICT (id) DO NOTHING;

-- Aktifkan Row Level Security (RLS)
ALTER TABLE base_prices ENABLE ROW LEVEL SECURITY;

-- Buat policy agar semua orang bisa membaca (SELECT) harga ini
CREATE POLICY "Allow public read access" ON base_prices FOR SELECT USING (true);

-- Buat policy agar semua orang bisa memperbarui (UPDATE) harga ini (sementara/sesuai kebutuhan lokal)
CREATE POLICY "Allow public update access" ON base_prices FOR UPDATE USING (true);
