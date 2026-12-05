import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Modal from "@/components/admin/Modal";
import ActionForm from "@/components/admin/ActionForm";
import StatusBadge from "@/components/ui/StatusBadge";
import { requireAdmin } from "@/lib/admin/auth";
import { unwrap } from "@/lib/admin/db";
import { createRental, updateRental } from "@/lib/admin/rental-actions";
import { todayJakarta } from "@/lib/application-schema";
import { rupiah, tanggal } from "@/lib/format";

export default async function RentalsPage() {
  const { db } = await requireAdmin();
  const [rentals, tenants, rooms] = await Promise.all([
    db.from("rentals").select("*, tenants(full_name), rooms(room_number)").order("start_date", { ascending: false }),
    db.from("tenants").select("id, full_name, phone").eq("is_archived", false).order("full_name"),
    db.from("rooms").select("id, room_number, price_monthly").neq("status", "maintenance").order("room_number"),
  ]);
  const today = todayJakarta();
  const tenantOptions = (unwrap(tenants) ?? []).map((t) => ({ value: t.id as string, label: `${t.full_name} (${t.phone})` }));
  const roomOptions = (unwrap(rooms) ?? []).map((r) => ({ value: r.id as string, label: `${r.room_number} - ${rupiah(Number(r.price_monthly))}` }));

  return (
    <>
      <PageHeader title="Penyewaan" action={
        <Modal label="+ Buat Penyewaan" title="Buat Penyewaan">
          {tenantOptions.length && roomOptions.length ? (
            <ActionForm action={createRental} reset fields={[
              { name: "tenant_id", label: "Penghuni", options: tenantOptions },
              { name: "room_id", label: "Kamar", options: roomOptions },
              { name: "start_date", label: "Tanggal mulai", type: "date", value: today, required: true },
              { name: "duration_months", label: "Durasi (bulan)", type: "number", value: "1", required: true },
              { name: "monthly_price", label: "Harga disepakati per bulan (Rp)", type: "number", required: true },
              { name: "due_day", label: "Tanggal jatuh tempo (1-28)", type: "number", value: "5", required: true },
              { name: "note", label: "Catatan (opsional)", type: "textarea" },
            ]} />
          ) : <p className="text-sm">Tambahkan penghuni dan kamar terlebih dahulu.</p>}
        </Modal>
      } />
      <DataTable headers={["Penghuni", "Kamar", "Periode", "Harga/bulan", "Total", "Jatuh Tempo", "Status", "Aksi"]}
        rows={(unwrap(rentals) ?? []).map((r) => {
          const tenant = (r.tenants as unknown as { full_name: string }).full_name;
          const room = (r.rooms as unknown as { room_number: string }).room_number;
          return {
            key: r.id, search: `${tenant} ${room}`,
            cells: [tenant, room,
              <span key="p">{tanggal(r.start_date)} - {tanggal(r.end_date)}
                {r.status === "active" && r.end_date < today && <span className="block text-xs text-red-600">Masa sewa lewat, perpanjang atau selesaikan</span>}
              </span>,
              rupiah(Number(r.monthly_price)), rupiah(Number(r.total_price)), `Tanggal ${r.due_day}`, <StatusBadge key="s" status={r.status} />,
              <Modal key="a" label="Ubah" title={`Ubah penyewaan ${tenant}`} triggerClass="btn-outline">
                <ActionForm action={updateRental.bind(null, r.id)} submit="Simpan Perubahan" fields={[
                  { name: "duration_months", label: "Durasi (tambah untuk memperpanjang)", type: "number", value: String(r.duration_months), required: true },
                  { name: "due_day", label: "Tanggal jatuh tempo (1-28)", type: "number", value: String(r.due_day), required: true },
                  { name: "status", label: "Status", value: r.status, options: [
                    { value: "active", label: "Aktif" }, { value: "completed", label: "Selesai" }, { value: "cancelled", label: "Dibatalkan" }] },
                  { name: "note", label: "Catatan", type: "textarea", value: r.note ?? "" },
                ]} />
              </Modal>],
          };
        })} />
    </>
  );
}
