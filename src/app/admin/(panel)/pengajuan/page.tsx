import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Modal from "@/components/admin/Modal";
import ActionForm from "@/components/admin/ActionForm";
import StatusBadge from "@/components/ui/StatusBadge";
import { requireAdmin } from "@/lib/admin/auth";
import { unwrap } from "@/lib/admin/db";
import { rentFromApplication, reviewApplication } from "@/lib/admin/rental-actions";
import { rupiah, tanggal, waLink } from "@/lib/format";

type Application = { full_name: string; status: string; start_date: string; duration_months: number };

// Isi pesan WhatsApp menyesuaikan status pengajuan. Ubah teks di sini sesuai kebutuhan.
function pesan(a: Application, kos: string, room: { room_number: string; price_monthly: number }) {
  const detail = `Detail pengajuan:\n- Kamar: ${room.room_number}\n- Harga: ${rupiah(room.price_monthly)}/bulan\n- Mulai sewa: ${tanggal(a.start_date)}\n- Durasi: ${a.duration_months} bulan`;
  const salam = `Halo ${a.full_name}, kami dari ${kos}.`;
  if (a.status === "approved")
    return `${salam}\n\nPengajuan sewa Anda telah DISETUJUI.\n\n${detail}\n\nSilakan konfirmasi kehadiran Anda untuk serah terima kamar dan pembayaran sewa bulan pertama. Terima kasih.`;
  if (a.status === "rejected")
    return `${salam}\n\nMohon maaf, pengajuan sewa kamar ${room.room_number} belum dapat kami setujui saat ini. Anda dapat memilih kamar lain yang tersedia di website kami. Terima kasih atas minat Anda.`;
  return `${salam}\n\nKami menerima pengajuan sewa Anda dan sedang memprosesnya.\n\n${detail}\n\nMohon konfirmasi apakah data di atas sudah benar. Terima kasih.`;
}

export default async function ApplicationsPage() {
  const { db } = await requireAdmin();
  const kos = unwrap(await db.from("kos").select("name").order("created_at").limit(1).maybeSingle())?.name ?? "Kos";
  const list = unwrap(
    await db.from("rental_applications").select("*, rooms(room_number, price_monthly), rentals(id)").order("created_at", { ascending: false }),
  ) ?? [];

  return (
    <>
      <PageHeader title="Pengajuan Sewa" />
      <DataTable headers={["Tanggal", "Nama", "Kamar", "Mulai", "Durasi", "Status", "Aksi"]}
        rows={list.map((a) => {
          const room = a.rooms as unknown as { room_number: string; price_monthly: number };
          // Supabase bisa mengembalikan satu objek atau daftar untuk relasi ini
          const rented = Array.isArray(a.rentals) ? a.rentals.length > 0 : Boolean(a.rentals);
          return {
            key: a.id, search: `${a.full_name} ${room.room_number} ${a.phone}`,
            cells: [tanggal(a.created_at.slice(0, 10)), a.full_name, room.room_number, tanggal(a.start_date), `${a.duration_months} bulan`,
              <StatusBadge key="s" status={a.status} />,
              <div key="a" className="flex gap-2">
                <a className="btn-outline" target="_blank" rel="noreferrer"
                  href={waLink(a.phone, pesan(a, kos, room))}>WhatsApp</a>
                <Modal label="Tinjau" title={a.full_name} triggerClass="btn-outline">
                  <dl className="space-y-1 text-sm">
                    <div><dt className="inline font-semibold">WhatsApp: </dt><dd className="inline">{a.phone}</dd></div>
                    <div><dt className="inline font-semibold">Email: </dt><dd className="inline">{a.email ?? "-"}</dd></div>
                    <div><dt className="inline font-semibold">Catatan pemohon: </dt><dd className="inline break-words">{a.message ?? "-"}</dd></div>
                  </dl>
                  <ActionForm action={reviewApplication.bind(null, a.id)} submit="Simpan Keputusan" fields={[
                    { name: "status", label: "Keputusan", value: a.status, options: [
                      { value: "pending", label: "Menunggu" }, { value: "approved", label: "Setujui" }, { value: "rejected", label: "Tolak" }] },
                    { name: "admin_note", label: "Catatan internal", type: "textarea", value: a.admin_note ?? "" },
                  ]} />
                </Modal>
                {a.status === "approved" && !rented && (
                  <Modal label="Buat Penyewaan" title={`Penyewaan untuk ${a.full_name}`}>
                    <ActionForm action={rentFromApplication.bind(null, a.id)} submit="Buat Penyewaan" fields={[
                      { name: "start_date", label: "Tanggal mulai", type: "date", value: a.start_date, required: true },
                      { name: "duration_months", label: "Durasi (bulan)", type: "number", value: String(a.duration_months), required: true },
                      { name: "monthly_price", label: "Harga disepakati per bulan (Rp)", type: "number", value: String(Number(room.price_monthly)), required: true },
                      { name: "due_day", label: "Tanggal jatuh tempo (1-28)", type: "number", value: "5", required: true },
                    ]} />
                  </Modal>
                )}
              </div>],
          };
        })} />
    </>
  );
}
