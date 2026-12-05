-- KosManage - 06: pengiriman pengajuan sewa dari website + pembatasan spam
begin;

-- Catatan percobaan kirim. IP disimpan dalam bentuk hash, bukan aslinya.
create table public.application_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  phone text not null,
  created_at timestamptz not null default now()
);
create index on public.application_attempts (ip_hash, created_at);
create index on public.application_attempts (phone, created_at);
create index on public.application_attempts (created_at);
alter table public.application_attempts enable row level security;
revoke all on public.application_attempts from anon, authenticated;
grant all on public.application_attempts to service_role;

-- Memeriksa batas dan menyimpan pengajuan dalam satu transaksi.
-- Hasil: ok | terlalu_sering | sudah_diajukan | kamar_tidak_tersedia
create function public.submit_application(
  p_room_id uuid, p_full_name text, p_phone text, p_email text,
  p_start_date date, p_duration int, p_message text, p_ip_hash text
) returns text
language plpgsql set search_path = '' as $$
begin
  -- Kunci agar pengiriman bersamaan dihitung satu per satu
  perform pg_advisory_xact_lock(hashtext('kosmanage_pengajuan'));

  delete from public.application_attempts where created_at < now() - interval '2 days';

  -- Batas: 5 per jam per perangkat, 3 per hari per nomor, 50 per jam total
  if (select count(*) from public.application_attempts
        where ip_hash = p_ip_hash and created_at > now() - interval '1 hour') >= 5
     or (select count(*) from public.application_attempts
        where phone = p_phone and created_at > now() - interval '1 day') >= 3
     or (select count(*) from public.application_attempts
        where created_at > now() - interval '1 hour') >= 50 then
    return 'terlalu_sering';
  end if;

  if not exists (select 1 from public.rooms r join public.kos k on k.id = r.kos_id
                 where r.id = p_room_id and r.status = 'available' and k.is_published) then
    return 'kamar_tidak_tersedia';
  end if;

  if p_start_date < public.today_jakarta() then
    raise exception 'Tanggal mulai sudah lewat';
  end if;

  if exists (select 1 from public.rental_applications
             where room_id = p_room_id and phone = p_phone and status = 'pending') then
    return 'sudah_diajukan';
  end if;

  insert into public.application_attempts (ip_hash, phone) values (p_ip_hash, p_phone);
  insert into public.rental_applications (room_id, full_name, phone, email, start_date, duration_months, message)
  values (p_room_id, p_full_name, p_phone, p_email, p_start_date, p_duration, p_message);
  return 'ok';
end $$;

-- Hanya server (secret key) yang boleh memanggil fungsi ini
revoke execute on function public.submit_application(uuid,text,text,text,date,int,text,text) from public, anon, authenticated;
grant execute on function public.submit_application(uuid,text,text,text,date,int,text,text) to service_role;
grant execute on function public.today_jakarta() to service_role;

-- Jelaskan pencatatan anti-spam pada kebijakan privasi
update public.settings
set value = value || E'\nUntuk mencegah spam, jejak tersandi dari alamat IP dan nomor WhatsApp pengirim dicatat sementara.'
where key = 'privacy' and value not like '%mencegah spam%';

commit;
