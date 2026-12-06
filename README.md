# Kumpulan Dokumen Laporan BLK Meulaboh by Mujahidin

Starter website untuk mengelola laporan bulanan BLK Meulaboh. Stack: Next.js App Router, TypeScript, Supabase Auth + PostgreSQL, dan Vercel.

## Fitur pada versi awal

- Login email/kata sandi melalui Supabase Auth (tidak ada pendaftaran publik).
- Satu paket laporan untuk satu bulan; satu paket dapat berisi banyak program/jurusan.
- Master 9 program pelatihan yang ditemukan dalam ZIP sumber.
- Pengaturan tahunan: nomor DIPA dan tanggal DIPA disimpan per tahun dan dapat dipakai bersama oleh semua jurusan.
- Checklist 40 item mengikuti urutan dan tulisan Daftar Isi sumber, termasuk item yang tidak memiliki format digital.
- Status dokumen: belum ditentukan, dibuat melalui website, file digital tersedia, sudah dicetak/tersedia fisik, atau tidak ada.
- Nomor halaman dapat dicatat untuk membantu penyusunan Daftar Isi.
- Pengelolaan daftar nominatif peserta per jurusan, termasuk tambah dan hapus peserta.
- Pustaka 36 file SK Word asli dari ZIP, dengan endpoint unduh yang memerlukan login.
- SQL schema dan kebijakan RLS Supabase.

## Penting: batas versi awal

Versi ini adalah fondasi aplikasi dan pengelolaan paket/checklist. **Pembuatan ulang otomatis seluruh Word/PDF belum diaktifkan.** Saya memeriksa 36 file SK di ZIP: placeholder yang sudah tertanam terutama `${nama_pengirim}` dan `${ttd_pengirim}`, sedangkan pada SK Penyelenggaraan juga ada `${nip_pengirim}`. Nomor SK, tanggal, nama program, jadwal, narasumber, dan isi tabel pada file-file itu masih berupa teks tetap yang berbeda-beda. Agar sistem tidak menghasilkan SK yang salah, setiap template perlu dipetakan dan diuji dahulu sebelum tombol generate Word diaktifkan.

Foto enam halaman Kata Pengantar/BAB I–III, dua foto Daftar Isi, serta file referensi non-Word dari ZIP disimpan di `reference-materials/` untuk dasar pembangunan ulang dokumen utama. Dokumen yang memang sudah dicetak dari bendahara/Kepala BLK tetap dicatat pada checklist sebagai “Sudah dicetak / tersedia fisik”; tidak perlu dibuat ulang.

## 1. Siapkan Supabase

1. Buat project baru di [Supabase](https://supabase.com/dashboard).
2. Buka **SQL Editor** lalu jalankan seluruh isi `supabase/schema.sql`.
3. Buka **Project Settings → API**. Salin Project URL dan Publishable key.
4. Buka **Authentication → Settings / Sign In** lalu matikan pendaftaran pengguna umum (Allow new users to sign up), jika opsi tersebut aktif.
5. Buka **Authentication → Users** dan buat akun login pertama secara manual.
6. Setelah akun dibuat, jalankan query promosi admin berikut di SQL Editor (ganti email):

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'EMAIL_LOGIN_ANDA');
```

7. Jika ingin menambah pengguna, buat akun dari Supabase Authentication. Pengguna terautentikasi berada di ruang kerja BLK yang sama pada versi awal.

## 2. Jalankan di komputer

1. Ekstrak ZIP source website.
2. Buka folder project di VS Code.
3. Salin `.env.example` menjadi `.env.local`.
4. Isi nilai berikut:

```env
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT-REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

5. Jalankan perintah:

```bash
npm install
npm run dev
```

6. Buka `http://localhost:3000`.

## 3. Upload ke GitHub

**Sangat disarankan membuat repository GitHub berstatus Private.** Folder `private-templates/` berisi SK asli yang dapat memuat nama, nomor surat, dan data kedinasan. Jangan unggah `.env.local` atau secret apa pun.

```bash
git init
git add .
git commit -m "Initial BLK Meulaboh report manager"
git branch -M main
git remote add origin https://github.com/USERNAME/NAMA-REPOSITORY.git
git push -u origin main
```

## 4. Hubungkan GitHub ke Vercel

1. Masuk ke [Vercel](https://vercel.com/dashboard).
2. Pilih **Add New → Project**.
3. Import repository GitHub yang baru dibuat.
4. Framework akan terdeteksi sebagai Next.js. Build command: `next build`.
5. Pada **Environment Variables**, tambahkan:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
6. Klik **Deploy**.
7. Setelah deploy, buka URL website dan login memakai akun Supabase.

Setiap push ke branch production (umumnya `main`) akan memicu deployment baru. Lihat panduan resmi [Vercel GitHub integration](https://vercel.com/docs/git/vercel-for-github).

## 5. Cara memakai aplikasi

1. Login.
2. Buat paket laporan berdasarkan bulan dan tahun. Satu bulan hanya satu paket.
3. Buka paket tersebut lalu tambahkan semua program yang berjalan di bulan itu (misalnya Menjahit, AC, Digital Marketing, Roti dan Kue, Barbershop, Barista).
4. Pilih satu jurusan. Checklist dokumen lengkap akan dibuat sesuai Daftar Isi.
5. Ubah status setiap dokumen sesuai kondisi sebenarnya. Item tetap terlihat meskipun statusnya “Tidak ada”.
6. Isi nomor halaman pada kolom Hal. untuk membantu daftar isi fisik.
7. Isi DIPA per tahun pada menu Pengaturan Tahunan.
8. Unduh template SK asli dari menu Template Word jika perlu melihat format sumber.

## Struktur penting

- `src/app/` — halaman dan route API Next.js.
- `src/components/` — komponen dashboard, paket laporan, checklist, dan pengaturan.
- `src/data/document-sections.json` — susunan Daftar Isi sesuai foto sumber.
- `src/data/template-manifest.json` — daftar 36 template SK.
- `private-templates/` — file SK Word asli, tidak berada di folder publik.
- `reference-materials/` — foto referensi Kata Pengantar/BAB I–III dan Daftar Isi.
- `supabase/schema.sql` — tabel, seed program, katalog dokumen, RLS, dan storage bucket.

## Catatan keamanan

- Jangan pernah memasukkan `service_role` key ke variabel `NEXT_PUBLIC_*` atau ke kode browser.
- Gunakan repository Private karena template Word memuat informasi kedinasan.
- Buat backup Supabase secara berkala.
- Untuk produksi, aktifkan MFA pada akun Supabase/Vercel bila tersedia dan gunakan kata sandi yang kuat.
