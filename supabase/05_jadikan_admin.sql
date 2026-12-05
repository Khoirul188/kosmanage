-- KosManage - 05: jadikan akun Anda sebagai admin
-- Buat dulu akunnya di Authentication > Users, lalu ganti email di bawah.
insert into public.profiles (id, full_name)
select id, 'Pemilik Kos' from auth.users where email = 'GANTI-DENGAN-EMAIL-ANDA';

-- Harus tampil 1 baris. Jika kosong, emailnya belum cocok.
select p.full_name, u.email, p.role from public.profiles p join auth.users u on u.id = p.id;
