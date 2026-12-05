import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Modal from "@/components/admin/Modal";
import ActionForm, { type FieldDef } from "@/components/admin/ActionForm";
import ActionButton from "@/components/admin/ActionButton";
import PhotoUpload from "@/components/admin/PhotoUpload";
import StatusBadge from "@/components/ui/StatusBadge";
import PhotoPlaceholder from "@/components/ui/PhotoPlaceholder";
import { requireAdmin } from "@/lib/admin/auth";
import { imageUrl, unwrap } from "@/lib/admin/db";
import { deleteRoom, removePhoto, saveRoom, setPrimaryPhoto } from "@/lib/admin/property-actions";
import { rupiah } from "@/lib/format";

type Image = { id: string; storage_path: string; is_primary: boolean; sort_order: number };

export default async function AdminRoomsPage() {
  const { db } = await requireAdmin();
  const [rooms, facilities] = await Promise.all([
    db.from("rooms").select("*, room_facilities(facility_id), room_images(id, storage_path, is_primary, sort_order)").order("room_number"),
    db.from("facilities").select("id, name").order("name"),
  ]);
  const options = (unwrap(facilities) ?? []).map((f) => ({ value: f.id as string, label: f.name as string }));
  const list = unwrap(rooms) ?? [];

  function roomFields(room?: (typeof list)[number]): FieldDef[] {
    return [
      { name: "room_number", label: "Nomor kamar", value: room?.room_number, required: true },
      { name: "room_type", label: "Tipe", value: room?.room_type, required: true },
      { name: "size", label: "Ukuran", value: room?.size },
      { name: "price_monthly", label: "Harga bulanan (Rp)", type: "number", value: room && String(Number(room.price_monthly)), required: true },
      // "Terisi" ditentukan oleh penyewaan aktif, jadi tidak dipilih manual
      {
        name: "status", label: "Status", value: room?.status,
        options: room?.status === "occupied"
          ? [{ value: "occupied", label: "Terisi (diatur oleh penyewaan)" }]
          : [{ value: "available", label: "Tersedia" }, { value: "maintenance", label: "Perawatan" }],
      },
      { name: "description", label: "Deskripsi", type: "textarea", value: room?.description },
      { name: "facilities", label: "Fasilitas", type: "checkboxes", options, checked: room?.room_facilities.map((f: { facility_id: string }) => f.facility_id) },
    ];
  }

  return (
    <>
      <PageHeader title="Kamar" action={
        <Modal label="+ Tambah Kamar" title="Tambah Kamar"><ActionForm action={saveRoom.bind(null, null)} fields={roomFields()} reset /></Modal>
      } />
      <DataTable headers={["Nomor", "Tipe", "Ukuran", "Harga", "Status", "Aksi"]}
        rows={list.map((r) => {
          const images = (r.room_images as Image[]).sort((a, b) => a.sort_order - b.sort_order);
          return {
            key: r.id, search: `${r.room_number} ${r.room_type}`,
            cells: [r.room_number, r.room_type, r.size, rupiah(Number(r.price_monthly)), <StatusBadge key="s" status={r.status} />,
              <div key="a" className="flex gap-2">
                <Modal label="Ubah" title={`Ubah Kamar ${r.room_number}`} triggerClass="btn-outline">
                  <ActionForm action={saveRoom.bind(null, r.id)} fields={roomFields(r)} submit="Simpan Perubahan" />
                </Modal>
                <Modal label={`Foto (${images.length})`} title={`Foto Kamar ${r.room_number}`} triggerClass="btn-outline">
                  <div className="grid gap-3 sm:grid-cols-2">
                    {images.map((i) => (
                      <div key={i.id} className="space-y-2">
                        <PhotoPlaceholder label={`Foto kamar ${r.room_number}`} src={imageUrl(i.storage_path)} className="h-32 rounded-lg" />
                        <div className="flex flex-wrap gap-2">
                          {i.is_primary
                            ? <span className="self-center text-xs font-semibold text-brand-700">Foto utama</span>
                            : <ActionButton label="Jadikan utama" action={setPrimaryPhoto.bind(null, r.id, i.id)} />}
                          <ActionButton label="Hapus" className="btn-danger" confirm="Hapus foto ini?" action={removePhoto.bind(null, "room_images", i.id)} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <PhotoUpload target={{ kind: "room", roomId: r.id }} label="Tambah foto" />
                </Modal>
                <Modal label="Hapus" title={`Hapus Kamar ${r.room_number}?`} triggerClass="btn-danger">
                  <p className="text-sm">Kamar yang punya riwayat pengajuan atau penyewaan tidak bisa dihapus. Ubah statusnya menjadi Perawatan.</p>
                  <ActionButton label="Ya, hapus" className="btn-danger" action={deleteRoom.bind(null, r.id)} />
                </Modal>
              </div>],
          };
        })} />
    </>
  );
}
