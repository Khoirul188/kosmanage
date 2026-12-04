import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Modal from "@/components/admin/Modal";
import DemoForm from "@/components/admin/DemoForm";
import StatusBadge from "@/components/ui/StatusBadge";
import { rooms } from "@/lib/data";
import { rupiah } from "@/lib/format";

const fields = [
  { label: "Nomor kamar", required: true },
  { label: "Tipe", required: true },
  { label: "Ukuran" },
  { label: "Harga bulanan (Rp)", type: "number", required: true },
  { label: "Status", options: ["Tersedia", "Perawatan"] },
  { label: "Deskripsi", type: "textarea" },
  { label: "Foto kamar", type: "file" },
];

export default function AdminRoomsPage() {
  return (
    <>
      <PageHeader title="Kamar" action={<Modal label="+ Tambah Kamar" title="Tambah Kamar"><DemoForm fields={fields} /></Modal>} />
      <DataTable headers={["Nomor", "Tipe", "Harga", "Status", "Aksi"]}
        rows={rooms.map((r) => ({
          key: r.id, search: `${r.number} ${r.type}`,
          cells: [r.number, r.type, rupiah(r.price), <StatusBadge key="s" status={r.status} />,
            <div key="a" className="flex gap-2">
              <Modal label="Ubah" title={`Ubah Kamar ${r.number}`} triggerClass="btn-outline">
                <DemoForm fields={[
                  { label: "Nomor kamar", value: r.number, required: true },
                  { label: "Tipe", value: r.type, required: true },
                  { label: "Harga bulanan (Rp)", type: "number", value: String(r.price), required: true },
                ]} />
              </Modal>
              <Modal label="Hapus" title={`Hapus Kamar ${r.number}?`} triggerClass="btn-danger">
                <p className="text-sm">Kamar dengan penyewaan aktif tidak boleh dihapus.</p>
                <DemoForm fields={[]} submit="Ya, hapus" />
              </Modal>
            </div>],
        }))} />
    </>
  );
}
