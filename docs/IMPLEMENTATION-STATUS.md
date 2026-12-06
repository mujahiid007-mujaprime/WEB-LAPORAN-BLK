# Status Implementasi BLK Meulaboh

## Infrastruktur terhubung
- Supabase project: `supabase-crimson-feather` (`kczdhwsyzxmiozrbpasx`), status aktif.
- Vercel project: `web-laporan-blk`, repository `mujahiid007-mujaprime/WEB-LAPORAN-BLK`.
- Environment variables Supabase URL dan publishable key telah disetel pada Vercel untuk Production, Preview, dan Development.
- Vercel Node.js runtime disetel ke 22.x.
- Deployment Protection SSO dibatasi ke Preview agar production dapat diakses staf melalui login Supabase.

## Database sudah disiapkan
- `profiles`
- `annual_settings`
- `training_programs` (9 data awal)
- `monthly_reports`
- `report_trainings`
- `document_catalog` (40 item)
- `report_documents`
- `participants`
- RLS aktif dan hak akses Data API diberikan hanya ke `authenticated`.
- Bucket privat `blk-report-files` dan policy Storage untuk pengguna terautentikasi.

## Source aplikasi
- Login Supabase.
- Paket laporan bulanan.
- Banyak program pelatihan dalam satu paket.
- Checklist 40 item per program.
- Pengaturan DIPA per tahun.
- Pengelolaan peserta.
- Upload dan unduh lampiran privat.
- Download 36 template Word.

## Yang belum selesai / perlu verifikasi
- Perubahan source terbaru belum dapat dipush ke GitHub karena konektor GitHub belum tersambung pada sesi ini.
- Deployment Vercel saat ini masih berasal dari commit GitHub yang sudah ada; perubahan source lokal pada paket ini belum live.
- `npm install` dari lingkungan kerja mengalami timeout dan cache npm tidak berisi dependensi, sehingga `npm run build` belum bisa dijalankan di sini. Build Vercel harus diperiksa setelah source terbaru di-push.
- Pemetaan otomatis isi SK ke seluruh template Word dan ekspor paket PDF belum diaktifkan.
- Akun pengguna pertama harus dibuat manual di Supabase Authentication → Users.
