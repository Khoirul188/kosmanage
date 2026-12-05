-- KosManage - 02: hak akses dan Row Level Security (RLS)
begin;

-- Benar hanya jika pengguna yang login terdaftar sebagai admin di tabel profiles
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') $$;

-- 1) Cabut semua hak bawaan, lalu beri seperlunya
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
grant usage on schema public to anon, authenticated, service_role;

grant select on public.kos, public.rooms, public.facilities, public.room_facilities,
  public.room_images, public.kos_images, public.settings to anon;

grant select, insert, update, delete on
  public.kos, public.rooms, public.facilities, public.room_facilities, public.room_images,
  public.kos_images, public.rental_applications, public.tenants, public.rentals,
  public.payments, public.expense_categories, public.expenses, public.settings
  to authenticated;
grant select on public.profiles, public.audit_logs, public.monthly_bills to authenticated;
grant usage on sequence public.payment_code_seq to authenticated;

grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- 2) Aktifkan RLS pada semua tabel
do $$
declare t text;
begin
  foreach t in array array['profiles','kos','rooms','facilities','room_facilities','room_images','kos_images',
    'rental_applications','tenants','rentals','payments','expense_categories','expenses','settings','audit_logs'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
  -- Admin boleh mengelola tabel operasional
  foreach t in array array['kos','rooms','facilities','room_facilities','room_images','kos_images',
    'rental_applications','tenants','rentals','payments','expense_categories','expenses','settings'] loop
    execute format('create policy admin_all on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

create policy baca_profil_sendiri on public.profiles for select to authenticated using (id = auth.uid());
create policy admin_baca_audit on public.audit_logs for select to authenticated using (public.is_admin());

-- 3) Pengunjung hanya membaca data kos yang dipublikasikan
create policy publik_kos on public.kos for select to anon using (is_published);
create policy publik_rooms on public.rooms for select to anon
  using (exists (select 1 from public.kos k where k.id = kos_id and k.is_published));
create policy publik_facilities on public.facilities for select to anon
  using (exists (select 1 from public.kos k where k.id = kos_id and k.is_published));
create policy publik_room_facilities on public.room_facilities for select to anon
  using (exists (select 1 from public.rooms r where r.id = room_id));
create policy publik_room_images on public.room_images for select to anon
  using (exists (select 1 from public.rooms r where r.id = room_id));
create policy publik_kos_images on public.kos_images for select to anon
  using (exists (select 1 from public.kos k where k.id = kos_id and k.is_published));
create policy publik_settings on public.settings for select to anon using (is_public);

-- Pengajuan sewa TIDAK diberi akses anon. Pengiriman dari website diproses
-- di server (Tahap 3) agar validasi dan anti-spam tidak bisa dilewati.

commit;
