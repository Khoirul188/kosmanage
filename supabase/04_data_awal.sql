-- KosManage - 04: data awal (sama dengan data contoh di website)
-- Ganti nama, alamat, dan nomor WhatsApp sesuai kos Anda.
begin;

insert into public.kos (name, slug, description, address, city, phone, email, is_published) values
  ('Kosan', 'kosan', 'Kos nyaman, bersih, dan aman, dekat kampus serta pusat kota.',
   'Jl. Contoh No. 10, Kudus, Jawa Tengah', 'Kudus', '6281234567890', 'halo@kosan.example', true);

insert into public.facilities (kos_id, name, icon, scope, description)
select k.id, v.* from public.kos k, (values
  ('WiFi', 'wifi', 'umum', 'Internet untuk seluruh penghuni.'),
  ('Parkir Motor', 'bike', 'umum', 'Area parkir beratap.'),
  ('Dapur Bersama', 'utensils', 'umum', 'Kompor dan wastafel.'),
  ('CCTV', 'cctv', 'umum', 'Pemantauan area bersama.'),
  ('AC', 'snowflake', 'kamar', 'Pendingin ruangan.'),
  ('Kamar Mandi Dalam', 'bath', 'kamar', 'Kamar mandi pribadi.')
) as v(name, icon, scope, description) where k.slug = 'kosan';

insert into public.rooms (kos_id, room_number, slug, room_type, price_monthly, size, status, description)
select k.id, v.* from public.kos k, (values
  ('A1', 'kamar-a1', 'Standar', 650000, '3 x 3 m', 'available', 'Kamar standar dengan kasur, lemari, dan meja belajar.'),
  ('A2', 'kamar-a2', 'Standar', 650000, '3 x 3 m', 'available', 'Kamar standar menghadap taman.'),
  ('B1', 'kamar-b1', 'Deluxe', 950000, '3 x 4 m', 'available', 'Kamar luas dengan kamar mandi dalam.'),
  ('B2', 'kamar-b2', 'Deluxe AC', 1250000, '3 x 4 m', 'available', 'Kamar ber-AC dengan kamar mandi dalam.'),
  ('C1', 'kamar-c1', 'Standar', 600000, '3 x 3 m', 'maintenance', 'Sedang dalam perbaikan.')
) as v(room_number, slug, room_type, price_monthly, size, status, description) where k.slug = 'kosan';

insert into public.room_facilities (room_id, facility_id)
select r.id, f.id from (values
  ('A1', 'WiFi'),
  ('A1', 'Parkir Motor'),
  ('A2', 'WiFi'),
  ('A2', 'Parkir Motor'),
  ('B1', 'WiFi'),
  ('B1', 'Kamar Mandi Dalam'),
  ('B2', 'WiFi'),
  ('B2', 'AC'),
  ('B2', 'Kamar Mandi Dalam'),
  ('C1', 'WiFi')
) as v(room_number, facility)
join public.rooms r on r.room_number = v.room_number
join public.facilities f on f.name = v.facility and f.kos_id = r.kos_id;

insert into public.expense_categories (name) values
  ('Listrik'), ('Air'), ('Internet'), ('Kebersihan'), ('Perbaikan'), ('Lainnya');

insert into public.settings (key, value, is_public) values
  ('hero_title', 'Kos Nyaman, Harga Terjangkau.', true),
  ('about_text_1', 'Kosan berlokasi di Kudus dan cocok untuk mahasiswa maupun pekerja yang mencari tempat tinggal bersih dan aman.', true),
  ('about_text_2', 'Lihat kamar, bandingkan harga, lalu ajukan sewa langsung dari website tanpa perlu membuat akun.', true),
  ('cta_title', 'Temukan Nyamanmu di Kosan', true),
  ('cta_text', 'Ada pertanyaan soal kamar atau harga? Hubungi pemilik kos langsung.', true),
  ('privacy', 'Data pada formulir pengajuan (nama, nomor WhatsApp, email, rencana sewa) hanya digunakan untuk memproses pengajuan sewa.
Data hanya dapat diakses oleh pemilik atau admin kos dan tidak ditampilkan kepada pengunjung lain.
Anda dapat meminta perbaikan atau penghapusan data dengan menghubungi pemilik kos.', true),
  ('rules', 'Jaga kebersihan kamar dan area bersama.
Tamu wajib melapor kepada pemilik kos.
Pembayaran dilakukan sebelum tanggal jatuh tempo.', true),
  ('hero_image', '', true),
  ('about_image', '', true),
  ('logo_image', '', true);

commit;
