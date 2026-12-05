-- KosManage - 07: membuat penyewaan dari pengajuan yang disetujui
begin;

-- Penghuni dan penyewaan dibuat dalam satu transaksi: jika salah satu gagal, keduanya batal.
-- security invoker (bawaan): RLS tetap berlaku, jadi hanya admin yang berhasil.
create function public.create_rental_from_application(
  p_application_id uuid, p_start_date date, p_duration int, p_price numeric, p_due_day int
) returns uuid
language plpgsql set search_path = '' as $$
declare a public.rental_applications; v_tenant uuid; v_rental uuid;
begin
  if not public.is_admin() then raise exception 'Khusus admin'; end if;

  select * into a from public.rental_applications where id = p_application_id for update;
  if a.id is null or a.status <> 'approved' then
    raise exception 'Pengajuan belum disetujui';
  end if;
  if exists (select 1 from public.rentals where application_id = a.id) then
    raise exception 'Penyewaan untuk pengajuan ini sudah dibuat';
  end if;

  -- Pakai data penghuni lama jika nomor dan namanya sama
  select id into v_tenant from public.tenants
   where phone = a.phone and lower(full_name) = lower(trim(a.full_name)) and not is_archived
   limit 1;
  if v_tenant is null then
    insert into public.tenants (full_name, phone, email)
    values (trim(a.full_name), a.phone, a.email) returning id into v_tenant;
  end if;

  insert into public.rentals (tenant_id, room_id, application_id, start_date, duration_months, monthly_price, due_day)
  values (v_tenant, a.room_id, a.id, p_start_date, p_duration, p_price, p_due_day)
  returning id into v_rental;
  return v_rental;
end $$;

revoke execute on function public.create_rental_from_application(uuid,date,int,numeric,int) from public, anon;
grant execute on function public.create_rental_from_application(uuid,date,int,numeric,int) to authenticated;
grant execute on function public.today_jakarta(), public.refresh_room_statuses() to authenticated;

commit;
