# Memasukkan source terbaru ke GitHub dan Vercel

Project Vercel yang sudah digunakan adalah `web-laporan-blk` dan repository yang terhubung adalah `mujahiid007-mujaprime/WEB-LAPORAN-BLK`.

## Cara mengganti source repository

1. Download dan ekstrak ZIP source terbaru.
2. Buka repository GitHub `WEB-LAPORAN-BLK`.
3. Pastikan branch yang digunakan adalah `main`.
4. Upload seluruh isi folder `blk-meulaboh-web` ke root repository. Jangan mengunggah folder induk tambahan sehingga `package.json` harus berada di root repository.
5. Pilih opsi untuk mengganti file yang namanya sama dengan source baru.
6. Commit perubahan ke branch `main`.
7. Vercel akan mendeteksi commit baru dan menjalankan deployment otomatis.

## Environment Vercel

Project Vercel yang sudah terhubung sebelumnya telah disiapkan dengan:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Keduanya ditujukan untuk Production, Preview, dan Development. Jangan menambahkan `service_role` key ke variabel `NEXT_PUBLIC_*`.

## Supabase

Migration `supabase/migrations/20261206_document_studio.sql` sudah diterapkan pada project Supabase yang terhubung. Jika menggunakan project Supabase baru, jalankan `supabase/schema.sql` atau migration tersebut setelah skema awal tersedia.

## Pemeriksaan setelah deployment

1. Buka domain Vercel dan login.
2. Buka menu Ruang Dokumen.
3. Buka Daftar Nominatif, isi satu peserta percobaan, simpan, lalu muat ulang untuk memastikan data tersimpan.
4. Periksa pratinjau dan dialog cetak dengan ukuran 30 × 21,6 cm, landscape, skala 100%.
5. Buka salah satu SK dan bandingkan pratinjau dengan file Word sumber sebelum digunakan sebagai dokumen resmi.

Simpan repository sebagai **Private** karena memuat dokumen internal dan contoh data administrasi.
