import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Modal from "@/components/admin/Modal";
import ActionForm from "@/components/admin/ActionForm";
import StatusBadge from "@/components/ui/StatusBadge";
import { requireAdmin } from "@/lib/admin/auth";
import { unwrap } from "@/lib/admin/db";
import { rentFromApplication, reviewApplication } from "@/lib/admin/rental-actions";
import { tanggal, waLink } from "@/lib/format";

export default async function ApplicationsPage() {
  const { db } = await requireAdmin();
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
                  href={waLink(a.phone, `Halo ${a.full_name}, terkait pengajuan kamar ${room.room_number}.`)}>WhatsApp</a>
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
