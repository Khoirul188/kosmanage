# KosManage

Website manajemen kos: halaman publik untuk calon penyewa dan dashboard admin untuk pengelola.

## Fitur

**Website publik** (tanpa login)
- Beranda, daftar dan detail kamar dengan pencarian dan filter, fasilitas, tentang (sejarah, jam kunjungan, peraturan), lokasi, kebijakan privasi.
- Form pengajuan sewa dengan validasi dan pembatasan spam.

**Dashboard admin** (`/admin`, wajib login)
- Dashboard ringkasan: kamar, penghuni, pendapatan, pengeluaran, tagihan, grafik.
- Kelola data kos, kamar (beserta foto), fasilitas, pengajuan, penghuni, dan penyewaan.
- Pembayaran per periode (boleh dicicil), unggah bukti ke penyimpanan privat, verifikasi, tolak, dan batalkan.
- Pengeluaran beserta nota dan kategori.
- Laporan dengan filter, export PDF dan Excel, serta cetak.
- Pengaturan logo, foto, galeri, dan teks website.

**Aturan bisnis**: sewa bulanan, tanpa deposit, satu penyewaan aktif per kamar, pembayaran boleh dicicil. Hanya pembayaran terverifikasi yang dihitung sebagai pendapatan.

## Teknologi

Next.js (App Router) · TypeScript · Tailwind CSS · Supabase (PostgreSQL, Auth, Storage) · Vercel · zod · jsPDF · write-excel-file · Recharts

## Struktur singkat

```
src/app/(publik)/      halaman publik
src/app/admin/         login dan dashboard admin
src/lib/admin/         aksi server, validasi, laporan
src/lib/supabase/      klien Supabase
src/proxy.ts           penjaga halaman /admin
supabase/              skrip SQL (jalankan berurutan)
```

## Menjalankan di komputer

Kebutuhan: Node.js (LTS), akun Supabase gratis.

1. Pasang dependensi:
   ```
   npm install
   ```
2. Buat project di [supabase.com](https://supabase.com).
3. Di Supabase > **SQL Editor**, jalankan isi file di folder `supabase/` **berurutan**:
   `01_skema.sql`, `02_keamanan.sql`, `03_storage.sql`, `04_data_awal.sql`, `06_pengajuan.sql`, `07_admin.sql`, `08_pembayaran.sql`.
   Sebelum `04_data_awal.sql`, ganti alamat, nomor WhatsApp (format `62...`), dan email contoh.
4. Buat akun admin: Supabase > **Authentication > Users > Add user** (centang *Auto Confirm User*). Lalu ganti email di `05_jadikan_admin.sql` dan jalankan.
5. Matikan pendaftaran publik: Authentication > Sign In / Providers > *Allow new users to sign up* nonaktif.
6. Salin `env.example` menjadi `.env.local`, lalu isi:

   | Variabel | Keterangan |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | URL project |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | publishable key |
   | `SUPABASE_SECRET_KEY` | secret key, **hanya server** |

7. Jalankan:
   ```
   npm run dev
   ```
   Website di `http://localhost:3000`, admin di `http://localhost:3000/admin/login`.

Perintah lain: `npm run build` (build produksi), `npm run lint`.

## Deploy ke Vercel

1. Push ke GitHub, lalu di [vercel.com](https://vercel.com) pilih **Add New > Project** dan impor repository.
2. Isi ketiga environment variable di atas.
3. Klik **Deploy**. Setiap push ke `main` akan men-deploy ulang otomatis.
4. Isi **Site URL** di Supabase > Authentication > URL Configuration dengan alamat Vercel.

Paket gratis (Hobby) Vercel ditujukan untuk pemakaian non-komersial.

## Keamanan

- `SUPABASE_SECRET_KEY` tidak boleh memakai awalan `NEXT_PUBLIC_`, tidak boleh di-commit, dan tidak boleh dibagikan. File `.env*` sudah masuk `.gitignore`.
- Row Level Security aktif di semua tabel. Pengunjung hanya dapat membaca data kos yang dipublikasikan.
- Bukti pembayaran dan nota disimpan di bucket privat dan dibuka lewat tautan sementara khusus admin.
- Setiap halaman dan aksi admin memeriksa sesi dan profil admin di server.
- Halaman admin tidak diindeks mesin pencari.

## Catatan

- Lupa kata sandi admin: atur ulang lewat Supabase > Authentication > Users (reset lewat email belum tersedia).
- Pembayaran terverifikasi tidak dapat dihapus, hanya dibatalkan dengan alasan; riwayat tetap tersimpan.
- Status kamar diperbarui otomatis saat dashboard admin dibuka.