# Kumpulan Dokumen Laporan BLK Meulaboh by Mujahidin

Aplikasi pengelolaan paket laporan bulanan BLK Meulaboh Kabupaten Aceh Barat. Stack: Next.js App Router, TypeScript, Supabase Auth + PostgreSQL + Storage, dan Vercel.

## Fitur yang tersedia

- Login email/kata sandi melalui Supabase Auth; tidak ada pendaftaran publik pada antarmuka.
- Satu paket laporan untuk satu bulan; satu paket dapat berisi banyak program/jurusan.
- Master 9 program pelatihan awal dari sumber.
- Pengaturan DIPA tahunan yang dipakai bersama oleh seluruh jurusan pada tahun yang sama.
- Checklist 40 item mengikuti urutan daftar isi sumber.
- Status dokumen: belum ditentukan, dibuat melalui website, file digital tersedia, tersedia fisik, atau tidak ada.
- Nomor halaman dapat dicatat untuk daftar isi.
- Daftar nominatif peserta per jurusan, tambah dan hapus peserta.
- Upload berkas pendukung ke bucket privat Supabase Storage dan unduh melalui signed URL.
- Pustaka 36 file SK Word asli/revisi, endpoint unduh yang memerlukan login.

## Batasan yang perlu diketahui

Pembuatan otomatis isi semua template Word menjadi dokumen final belum diaktifkan. Template SK mempunyai placeholder dan susunan tabel yang berbeda-beda; pemetaan per dokumen perlu diuji agar nomor, tanggal, nama, isi konsiderans, serta tabel tidak salah. Fitur yang sudah aktif adalah pengelolaan data laporan, checklist, daftar peserta, upload/download lampiran, dan unduh template Word.

Empat template SK Peracikan Minuman Kopi II disimpan sebagai salinan **(REVISI)** dengan nama dan teks program menjadi Peracikan Minuman Kopi I. Template Peracikan Minuman Kopi I asli tetap dipertahankan agar tidak ada file sumber yang tertimpa.

Dokumen pendukung yang memang disediakan bendahara/Kepala BLK dalam bentuk cetak tetap dicatat sebagai tersedia fisik; tidak perlu dibuat ulang atau diunggah ke website.

## Konfigurasi aplikasi

### Environment variables

```env
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT-REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Jangan pernah memasukkan `service_role` atau secret key ke variabel `NEXT_PUBLIC_*` atau ke kode browser.

### Supabase

Skema database ada di `supabase/schema.sql`. Skema yang sama telah diterapkan pada project Supabase yang tersambung untuk aplikasi ini. Tabel menggunakan RLS; hanya pengguna yang sudah login yang dapat mengelola data workspace BLK. Bucket `blk-report-files` bersifat privat.

Untuk membuat akun login:
1. Buka Supabase Dashboard → Authentication → Users.
2. Tambahkan pengguna secara manual dengan email dan kata sandi sementara.
3. Pastikan email/akun aktif, lalu login melalui website.
4. Profil otomatis dibuat oleh trigger `on_auth_user_created`.

Untuk menjadikan akun pertama sebagai admin (role belum digunakan untuk membatasi menu di UI versi ini), jalankan query berikut di SQL Editor dengan email yang benar:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'EMAIL_LOGIN_ANDA');
```

Jangan aktifkan pendaftaran publik jika aplikasi hanya dipakai staf internal.

### Vercel dan GitHub

Repository GitHub yang terhubung: `mujahiid007-mujaprime/WEB-LAPORAN-BLK` (branch `main`). Project Vercel: `web-laporan-blk`.

Pastikan environment variables di atas tersedia untuk Production, Preview, dan Development. Set framework ke Next.js dan Node.js 22.x. Setelah perubahan source di-push ke `main`, Vercel akan membangun ulang website.

## Jalankan lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

Untuk memeriksa TypeScript:

```bash
npm run lint
```

Untuk build produksi:

```bash
npm run build
```

## Alur penggunaan

1. Login.
2. Buat paket laporan berdasarkan bulan dan tahun.
3. Buka paket dan tambahkan semua program pelatihan yang berjalan.
4. Pilih jurusan untuk melihat checklist 40 dokumen.
5. Atur status, nomor halaman, lalu unggah berkas pendukung jika dokumennya tersedia secara digital.
6. Unduh lampiran melalui tombol Unduh Berkas; file privat diberikan melalui signed URL.
7. Kelola peserta pada panel daftar nominatif.
8. Isi nomor DIPA dan identitas instansi pada Pengaturan Tahunan.
9. Unduh template SK dari menu Template Word.

## Struktur proyek

- `src/app/` — halaman dan API routes Next.js.
- `src/components/` — dashboard, laporan, peserta, checklist, pengaturan.
- `src/data/document-sections.json` — susunan daftar isi.
- `src/data/template-manifest.json` — daftar template Word.
- `private-templates/` — template Word; diunduh melalui endpoint terautentikasi.
- `reference-materials/` — foto dan file referensi dari sumber awal.
- `supabase/schema.sql` — definisi tabel, seed data, RLS, grants, dan Storage.

## Keamanan

- Gunakan repository GitHub Private karena template dan materi dapat memuat data kedinasan.
- Jangan unggah `.env.local`, service role key, secret key, atau password.
- Gunakan kata sandi kuat dan batasi akun Supabase hanya untuk staf yang berwenang.
- Backup database dan berkas Storage secara berkala.
