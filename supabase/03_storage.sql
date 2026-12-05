-- KosManage - 03: bucket penyimpanan file (maksimal 5 MB, hanya JPG/PNG/WebP)
begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('public-property-images',   'public-property-images',   true,  5242880, array['image/jpeg','image/png','image/webp']),
  ('private-payment-proofs',   'private-payment-proofs',   false, 5242880, array['image/jpeg','image/png','image/webp']),
  ('private-expense-receipts', 'private-expense-receipts', false, 5242880, array['image/jpeg','image/png','image/webp']);

-- Hanya admin yang boleh mengunggah, melihat daftar, mengganti, dan menghapus.
-- Foto di bucket publik tetap bisa ditampilkan lewat URL publiknya.
create policy kosmanage_admin_files on storage.objects for all to authenticated
  using (bucket_id in ('public-property-images','private-payment-proofs','private-expense-receipts') and public.is_admin())
  with check (bucket_id in ('public-property-images','private-payment-proofs','private-expense-receipts') and public.is_admin());

commit;
