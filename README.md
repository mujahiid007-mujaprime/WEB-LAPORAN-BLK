# Kumpulan Dokumen Laporan BLK Meulaboh by Mujahidin

Pusat pembuat dokumen BLK Meulaboh berbasis Next.js, Supabase, dan Vercel. Sistem beralih dari paket laporan bulanan menjadi **pembuat dokumen per template**: pengguna memilih dokumen, mengisi data, melihat pratinjau, lalu mencetak atau menyimpan PDF dari browser.

## Fitur dalam source ini

- Login email/password melalui Supabase Auth.
- Dashboard katalog 40 item mengikuti urutan Daftar Isi laporan asli.
- Pembuat Daftar Nominatif berbasis template Word yang diberikan pengguna: 30 × 21,6 cm, landscape, 10 kolom, 16 baris per halaman.
- Halaman lanjutan Daftar Nominatif mengulang kop, judul, dan header tabel; nomor peserta berlanjut; tanda tangan hanya pada halaman terakhir.
- Data nominatif tersimpan di Supabase dan dapat dibuka kembali.
- Input peserta manual atau tempel banyak baris dari Excel (TSV).
- Pembuat SK Instruktur, SK DUDI, SK Soft Skill, dan SK Penyelenggaraan menggunakan isi paragraf/tabel dari 36 file Word sumber sebagai dasar pratinjau. Penggantian teks khusus disediakan agar nama/nomor yang spesifik dapat disesuaikan.
- Pembuat Daftar Hadir Peserta, Daftar Hadir Instruktur/DUDI/Soft Skill, dan Tanda Terima Konsumsi berdasarkan struktur file Excel sumber.
- Pembuat surat undangan/balasan DUDI, jadwal rekrutmen/pelatihan, pengumuman, editor materi dan bagian narasi laporan.
- Item yang menurut alur BLK disediakan dalam bentuk fisik tetap ditampilkan dan tidak dipaksa dibuat atau diunggah ulang.
- Pustaka template Word dan Excel asli untuk arsip/unduhan setelah login.
- Pengaturan DIPA per tahun dan pejabat penandatangan default.

## Menjalankan lokal

1. Salin `.env.example` menjadi `.env.local`.
2. Isi URL dan publishable key dari Supabase project.
3. Jalankan:

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT-REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

## Supabase

- Project yang disiapkan: `kczdhwsyzxmiozrbpasx`.
- Migration pembuat dokumen: `supabase/migrations/20261206_document_studio.sql`.
- Migration tersebut sudah diterapkan ke project Supabase yang terhubung pada saat source ini dibuat.
- Semua tabel dokumen dan data peserta memakai RLS dan hanya dapat diakses oleh pengguna yang berhasil login.
- Jangan aktifkan pendaftaran publik. Buat akun pengguna melalui Supabase Authentication.
- NIK, tanggal lahir, alamat, nomor HP, dan email peserta adalah data pribadi. Batasi akun login hanya kepada petugas yang berwenang.

## Vercel

Hubungkan repository GitHub ke project Vercel yang sudah ada. Pastikan environment variables di atas tersedia untuk Production, Preview, dan Development. Build command `next build`.

## Catatan kesetiaan template

- Daftar Nominatif mengikuti file Word baru `Template_Data_Peserta_Landscape.docx` yang diunggah pengguna. Cetakan dibuat sebagai HTML/CSS agar dapat dicetak langsung dari browser.
- Isi 36 template SK dan 6 file Excel sumber disertakan dan dipakai sebagai acuan. Pada sumber SK, terdapat salinan Peracikan Minuman Kopi I dan versi revisinya; template SK Peracikan Minuman Kopi II belum ditemukan sebagai file terpisah. Pratinjau SK pada versi ini merekonstruksi paragraf dan tabel dari sumber Word; karena Word source tidak semuanya memiliki placeholder seragam, periksa pratinjau dan gunakan fitur penggantian teks khusus sebelum mencetak.
- Beberapa dokumen pada Daftar Isi tidak memiliki template digital atau memang disiapkan dalam bentuk cetak oleh bendahara/Kepala BLK. Dokumen tersebut ditandai sebagai dokumen fisik, bukan dibuat ulang.
- Foto referensi untuk dokumen tertentu tetap disertakan dalam `reference-materials/source-files`. Rekonstruksi digitalnya perlu dibandingkan dengan scan sebelum dianggap final.
- Tombol **Simpan PDF** membuka dialog cetak browser. Pilih printer `Save as PDF`.

## Struktur penting

- `src/components/NominativeBuilder.tsx` — pembuat Daftar Nominatif.
- `src/components/DocumentBuilder.tsx` — pembuat dokumen lain.
- `src/data/document-catalog.ts` — katalog 40 item Daftar Isi dan tipe pembuat dokumen.
- `src/data/sk-templates.json` — ekstraksi paragraf/tabel 36 template SK.
- `private-templates/` — file Word sumber, disajikan hanya melalui endpoint yang memerlukan login.
- `reference-materials/source-files/` — file Excel dan foto referensi sumber.
- `supabase/migrations/` — skema tambahan pembuat dokumen.
