-- KosManage - 08: pengaman tambahan untuk pembayaran cicilan
begin;

create function public.payments_limit() returns trigger
language plpgsql set search_path = '' as $$
declare v_price numeric; v_other numeric;
begin
  -- Pembayaran yang ditolak atau dibatalkan tidak dihitung
  if new.status = 'rejected' or new.voided_at is not null then return new; end if;

  -- Kunci penyewaan agar dua pencatatan bersamaan dihitung satu per satu
  select monthly_price into v_price from public.rentals where id = new.rental_id for update;
  select coalesce(sum(amount), 0) into v_other from public.payments
   where rental_id = new.rental_id and period_start = new.period_start
     and id <> new.id and status <> 'rejected' and voided_at is null;

  if v_other + new.amount > v_price then
    raise exception 'Total cicilan melebihi tagihan periode ini. Sisa yang bisa dicatat: Rp %', trim(to_char(greatest(v_price - v_other, 0), 'FM999999999990'));
  end if;
  if new.status = 'verified' and new.payment_method <> 'tunai' and new.proof_storage_path is null then
    raise exception 'Bukti transaksi wajib ada sebelum diverifikasi';
  end if;
  return new;
end $$;

-- Nama diurutkan setelah payments_guard, sehingga periode sudah diperiksa lebih dulu
create trigger payments_limit before insert or update on public.payments
  for each row execute function public.payments_limit();

commit;
