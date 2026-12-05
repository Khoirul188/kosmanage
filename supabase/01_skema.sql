-- KosManage - 01: tabel, aturan data, trigger, dan view
-- Jalankan SEKALI pada proyek Supabase yang masih kosong.
begin;

create extension if not exists btree_gist with schema extensions;

-- Tanggal hari ini menurut zona waktu Indonesia bagian barat
create function public.today_jakarta() returns date
language sql stable set search_path = '' as
$$ select (now() at time zone 'Asia/Jakarta')::date $$;

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as
$$ begin new.updated_at = now(); return new; end $$;

-- ---------- Tabel ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'admin' check (role = 'admin'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.kos (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null default '',
  address text not null,
  city text not null default '',
  phone text not null check (phone ~ '^62[0-9]{8,13}$'),
  email text,
  latitude numeric(9,6) check (latitude between -90 and 90),
  longitude numeric(9,6) check (longitude between -180 and 180),
  map_link text check (map_link ~ '^https://'),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  kos_id uuid not null references public.kos(id) on delete restrict,
  room_number text not null,
  slug text not null unique,
  room_type text not null,
  description text not null default '',
  price_monthly numeric(12,2) not null check (price_monthly > 0),
  size text not null default '',
  status text not null default 'available' check (status in ('available','occupied','maintenance')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (kos_id, room_number)
);

create table public.facilities (
  id uuid primary key default gen_random_uuid(),
  kos_id uuid not null references public.kos(id) on delete cascade,
  name text not null,
  icon text not null default 'other',
  description text not null default '',
  scope text not null check (scope in ('umum','kamar')),
  created_at timestamptz not null default now(),
  unique (kos_id, name)
);

create table public.room_facilities (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  facility_id uuid not null references public.facilities(id) on delete cascade,
  unique (room_id, facility_id)
);

create table public.room_images (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  storage_path text not null,
  is_primary boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create unique index room_images_one_primary on public.room_images(room_id) where is_primary;

create table public.kos_images (
  id uuid primary key default gen_random_uuid(),
  kos_id uuid not null references public.kos(id) on delete cascade,
  storage_path text not null,
  label text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.rental_applications (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete restrict,
  full_name text not null check (char_length(trim(full_name)) between 2 and 100),
  phone text not null check (phone ~ '^62[0-9]{8,13}$'),
  email text check (char_length(email) <= 150),
  start_date date not null,
  duration_months int not null check (duration_months between 1 and 60),
  message text check (char_length(message) <= 1000),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_note text,
  status_changed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tenants (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null check (phone ~ '^62[0-9]{8,13}$'),
  email text,
  identity_number text,
  address text,
  emergency_contact text,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Sewa bulanan: tanggal akhir dan total dihitung otomatis
create table public.rentals (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete restrict,
  room_id uuid not null references public.rooms(id) on delete restrict,
  application_id uuid unique references public.rental_applications(id) on delete set null,
  start_date date not null,
  duration_months int not null check (duration_months between 1 and 60),
  end_date date generated always as (((start_date + make_interval(months => duration_months))::date - 1)) stored,
  monthly_price numeric(12,2) not null check (monthly_price > 0),
  total_price numeric(14,2) generated always as (monthly_price * duration_months) stored,
  due_day int not null check (due_day between 1 and 28),
  status text not null default 'active' check (status in ('active','completed','cancelled')),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- Satu kamar tidak boleh punya dua penyewaan aktif pada periode yang bertabrakan
alter table public.rentals add constraint rentals_no_overlap
  exclude using gist (room_id with =, daterange(start_date, end_date, '[]') with &&)
  where (status = 'active');

create sequence public.payment_code_seq;

-- Pembayaran boleh dicicil: beberapa baris dengan period_start yang sama
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  rental_id uuid not null references public.rentals(id) on delete restrict,
  payment_code text not null unique default ('PAY-' || lpad(nextval('public.payment_code_seq')::text, 5, '0')),
  period_start date not null,
  period_end date not null,
  transaction_date date not null,
  amount numeric(12,2) not null check (amount > 0),
  payment_method text not null check (payment_method in ('transfer_bank','e_wallet','tunai')),
  proof_storage_path text,
  status text not null default 'pending_verification'
    check (status in ('pending_verification','verified','rejected')),
  admin_note text,
  verified_by uuid references public.profiles(id),
  verified_at timestamptz,
  voided_at timestamptz,
  void_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'rejected' or char_length(trim(coalesce(admin_note, ''))) > 0),
  check (voided_at is null or char_length(trim(coalesce(void_reason, ''))) > 0)
);

create table public.expense_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null default ''
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  kos_id uuid not null references public.kos(id) on delete restrict,
  category_id uuid not null references public.expense_categories(id) on delete restrict,
  description text not null,
  amount numeric(12,2) not null check (amount > 0),
  expense_date date not null,
  receipt_storage_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value text not null default '',
  is_public boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  entity_type text not null,
  entity_id uuid not null,
  action text not null,
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz not null default now()
);

-- ---------- Index ----------
create index on public.rooms (kos_id, status);
create index on public.facilities (kos_id);
create index on public.room_facilities (facility_id);
create index on public.room_images (room_id);
create index on public.kos_images (kos_id);
create index on public.rental_applications (room_id);
create index on public.rental_applications (status, created_at desc);
create index on public.rentals (tenant_id);
create index on public.rentals (room_id, status);
create index on public.payments (rental_id, period_start);
create index on public.payments (status, transaction_date);
create index on public.expenses (expense_date);
create index on public.expenses (category_id);
create index on public.audit_logs (entity_type, entity_id);

-- ---------- Trigger status kamar ----------
-- "occupied" selalu diturunkan dari penyewaan aktif yang sudah dimulai
create function public.rooms_guard() returns trigger
language plpgsql set search_path = '' as $$
declare busy boolean;
begin
  select exists (select 1 from public.rentals r
    where r.room_id = new.id and r.status = 'active' and r.start_date <= public.today_jakarta())
  into busy;
  if new.status = 'maintenance' then
    if busy then raise exception 'Kamar sedang ditempati, tidak bisa diubah ke perawatan'; end if;
  else
    new.status := case when busy then 'occupied' else 'available' end;
  end if;
  return new;
end $$;
create trigger rooms_guard before insert or update on public.rooms
  for each row execute function public.rooms_guard();

create function public.rentals_check() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status = 'active' and exists
     (select 1 from public.rooms where id = new.room_id and status = 'maintenance') then
    raise exception 'Kamar dalam perawatan tidak bisa disewakan';
  end if;
  if tg_op = 'UPDATE'
     and (new.start_date, new.monthly_price, new.room_id, new.tenant_id)
         is distinct from (old.start_date, old.monthly_price, old.room_id, old.tenant_id)
     and exists (select 1 from public.payments where rental_id = old.id) then
    raise exception 'Penyewaan yang sudah punya pembayaran tidak boleh diubah kamar, penghuni, harga, atau tanggal mulainya';
  end if;
  if tg_op = 'UPDATE' and exists (select 1 from public.payments p
       where p.rental_id = old.id and p.status <> 'rejected' and p.voided_at is null
         and p.period_start >= (new.start_date + make_interval(months => new.duration_months))::date) then
    raise exception 'Durasi tidak boleh memotong periode yang sudah dibayar';
  end if;
  return new;
end $$;
create trigger rentals_check before insert or update on public.rentals
  for each row execute function public.rentals_check();

create function public.rentals_sync_room() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op <> 'INSERT' then update public.rooms set updated_at = now() where id = old.room_id; end if;
  if tg_op <> 'DELETE' then update public.rooms set updated_at = now() where id = new.room_id; end if;
  return null;
end $$;
create trigger rentals_sync_room after insert or update or delete on public.rentals
  for each row execute function public.rentals_sync_room();

-- Dipanggil aplikasi untuk penyewaan yang tanggal mulainya baru tiba
create function public.refresh_room_statuses() returns void
language sql set search_path = '' as
$$ update public.rooms set updated_at = now() where status <> 'maintenance' $$;

create function public.applications_status_time() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status is distinct from old.status then new.status_changed_at := now(); end if;
  return new;
end $$;
create trigger applications_status_time before update on public.rental_applications
  for each row execute function public.applications_status_time();

-- ---------- Trigger pembayaran ----------
create function public.payments_guard() returns trigger
language plpgsql set search_path = '' as $$
declare r public.rentals; n int;
begin
  if tg_op = 'DELETE' then
    if old.status = 'verified' then
      raise exception 'Pembayaran terverifikasi tidak boleh dihapus, gunakan pembatalan';
    end if;
    return old;
  end if;

  if tg_op = 'UPDATE' and old.status = 'verified' then
    -- Setelah terverifikasi, hanya pembatalan (sekali) yang diizinkan
    if old.voided_at is not null
       or (to_jsonb(new) - array['voided_at','void_reason','updated_at'])
          is distinct from (to_jsonb(old) - array['voided_at','void_reason','updated_at']) then
      raise exception 'Pembayaran terverifikasi tidak boleh diubah';
    end if;
    return new;
  end if;

  select * into r from public.rentals where id = new.rental_id;
  if r.status = 'cancelled' then raise exception 'Penyewaan sudah dibatalkan'; end if;
  select i into n from generate_series(0, r.duration_months - 1) i
    where (r.start_date + make_interval(months => i))::date = new.period_start;
  if n is null then raise exception 'Awal periode tidak sesuai dengan jadwal penyewaan'; end if;
  new.period_end := (r.start_date + make_interval(months => n + 1))::date - 1;

  if tg_op = 'INSERT' then
    new.status := 'pending_verification';
    new.verified_by := null; new.verified_at := null;
    new.voided_at := null; new.void_reason := null;
  elsif new.status in ('verified','rejected') and new.status is distinct from old.status then
    new.verified_by := auth.uid(); new.verified_at := now();
  elsif new.status = 'pending_verification' then
    new.verified_by := null; new.verified_at := null;
  else
    new.verified_by := old.verified_by; new.verified_at := old.verified_at;
  end if;
  if new.status = 'verified' and new.verified_by is null then
    raise exception 'Verifikasi harus dilakukan oleh admin yang login';
  end if;
  return new;
end $$;
create trigger payments_guard before insert or update or delete on public.payments
  for each row execute function public.payments_guard();

-- ---------- Audit log ----------
create function public.write_audit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_logs (actor_id, entity_type, entity_id, action, old_data, new_data)
  values (
    (select id from public.profiles where id = auth.uid()),
    tg_table_name,
    case when tg_op = 'DELETE' then old.id else new.id end,
    lower(tg_op),
    case when tg_op <> 'INSERT' then to_jsonb(old) end,
    case when tg_op <> 'DELETE' then to_jsonb(new) end
  );
  return null;
end $$;
create trigger audit_payments after insert or update or delete on public.payments
  for each row execute function public.write_audit();
create trigger audit_rentals after insert or update or delete on public.rentals
  for each row execute function public.write_audit();
create trigger audit_expenses after insert or update or delete on public.expenses
  for each row execute function public.write_audit();

-- updated_at otomatis
do $$
declare t text;
begin
  foreach t in array array['profiles','kos','rooms','rental_applications','tenants','rentals','payments','expenses','settings'] loop
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- ---------- View tagihan per bulan ----------
-- security_invoker: view tetap tunduk pada RLS pemakainya
create view public.monthly_bills with (security_invoker = true) as
select r.id as rental_id, r.tenant_id, r.room_id, p.period_start, p.period_end, p.due_date,
       r.monthly_price as bill_amount,
       paid.total as paid_amount,
       greatest(r.monthly_price - paid.total, 0) as remaining_amount,
       case when paid.total >= r.monthly_price then 'paid'
            when paid.total > 0 then 'partial'
            else 'unpaid' end as bill_status
from public.rentals r
cross join lateral (
  select (r.start_date + make_interval(months => i))::date as period_start,
         (r.start_date + make_interval(months => i + 1))::date - 1 as period_end,
         -- jatuh tempo: tanggal due_day pertama sejak awal periode
         (date_trunc('month', r.start_date + make_interval(months => i))
           + make_interval(months => case when r.due_day < extract(day from r.start_date + make_interval(months => i)) then 1 else 0 end,
                           days => r.due_day - 1))::date as due_date
  from generate_series(0, r.duration_months - 1) i
) p
cross join lateral (
  select coalesce(sum(amount), 0) as total from public.payments
  where rental_id = r.id and period_start = p.period_start and status = 'verified' and voided_at is null
) paid
where r.status <> 'cancelled';

commit;
