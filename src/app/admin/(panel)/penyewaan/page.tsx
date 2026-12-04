import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Modal from "@/components/admin/Modal";
import DemoForm from "@/components/admin/DemoForm";
import StatusBadge from "@/components/ui/StatusBadge";
import { rentals, rooms, tenants } from "@/lib/data";
import { rupiah, tanggal } from "@/lib/format";

const fields = [
  { label: "Penghuni", options: tenants.map((t) => t.name) },
  { label: "Kamar", options: rooms.filter((r) => r.status === "available").map((r) => r.number) },
  { label: "Tanggal mulai", type: "date", required: true },
  { label: "Tanggal akhir", type: "date", required: true },
  { label: "Harga disepakati per bulan (Rp)", type: "number", required: true },
  { label: "Tanggal jatuh tempo (1-28)", type: "number", required: true },
];

export default function RentalsPage() {
  return (
    <>
      <PageHeader title="Penyewaan" action={<Modal label="+ Buat Penyewaan" title="Buat Penyewaan"><DemoForm fields={fields} /></Modal>} />
      <DataTable headers={["Penghuni", "Kamar", "Periode", "Harga/bulan", "Total", "Jatuh Tempo", "Status"]}
        rows={rentals.map((r) => ({
          key: r.id, search: `${r.tenant} ${r.room}`,
          cells: [r.tenant, r.room, `${tanggal(r.start)} - ${tanggal(r.end)}`, rupiah(r.price), rupiah(r.price * r.months),
            `Tanggal ${r.dueDay}`, <StatusBadge key="s" status={r.status} />],
        }))} />
    </>
  );
}
