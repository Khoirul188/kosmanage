import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Modal from "@/components/admin/Modal";
import DemoForm, { type FieldDef } from "@/components/admin/DemoForm";
import RowActions from "@/components/admin/RowActions";
import StatusBadge from "@/components/ui/StatusBadge";
import { facilities, rooms, type Room } from "@/lib/data";
import { rupiah } from "@/lib/format";

const statusLabel = { available: "Tersedia", occupied: "Terisi", maintenance: "Perawatan" };

// Satu daftar kolom untuk Tambah dan Ubah, agar isinya selalu sama
function roomFields(room?: Room): FieldDef[] {
  return [
    { label: "Nomor kamar", value: room?.number, required: true },
    { label: "Tipe", value: room?.type, required: true },
    { label: "Ukuran", value: room?.size },
    { label: "Harga bulanan (Rp)", type: "number", value: room && String(room.price), required: true },
    // "Terisi" ditentukan oleh penyewaan aktif, jadi tidak dipilih manual
    {
      label: "Status",
      options: room?.status === "occupied" ? ["Terisi"] : ["Tersedia", "Perawatan"],
      value: room && statusLabel[room.status],
    },
    { label: "Deskripsi", type: "textarea", value: room?.description },
    { label: "Fasilitas", type: "checkboxes", options: facilities.map((f) => f.name), checked: room?.facilities },
    { label: room ? "Tambah atau ganti foto (opsional)" : "Foto kamar", type: "file" },
  ];
}

export default function AdminRoomsPage() {
  return (
    <>
      <PageHeader title="Kamar" action={<Modal label="+ Tambah Kamar" title="Tambah Kamar"><DemoForm fields={roomFields()} /></Modal>} />
      <DataTable headers={["Nomor", "Tipe", "Ukuran", "Harga", "Status", "Aksi"]}
        rows={rooms.map((r) => ({
          key: r.id, search: `${r.number} ${r.type}`,
          cells: [r.number, r.type, r.size, rupiah(r.price), <StatusBadge key="s" status={r.status} />,
            <RowActions key="a" name={`Kamar ${r.number}`} fields={roomFields(r)}
              deleteBlocked={r.status === "occupied" ? "Kamar masih memiliki penyewaan aktif. Selesaikan penyewaan terlebih dahulu." : undefined} />],
        }))} />
    </>
  );
}