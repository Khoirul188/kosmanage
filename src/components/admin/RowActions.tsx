import Modal from "./Modal";
import DemoForm, { type FieldDef } from "./DemoForm";

// Tombol Ubah dan Hapus untuk satu baris tabel.
// Jika deleteBlocked diisi, penghapusan ditolak dan alasannya ditampilkan.
export default function RowActions({ name, fields, warning, deleteBlocked }: {
  name: string; fields: FieldDef[]; warning?: string; deleteBlocked?: string;
}) {
  return (
    <div className="flex gap-2">
      <Modal label="Ubah" title={`Ubah ${name}`} triggerClass="btn-outline">
        <DemoForm fields={fields} submit="Simpan Perubahan" />
      </Modal>
      <Modal label="Hapus" title={`Hapus ${name}?`} triggerClass="btn-danger">
        {deleteBlocked ? (
          <p className="text-sm text-red-700">{deleteBlocked}</p>
        ) : (
          <>
            <p className="text-sm">{warning ?? "Tindakan ini tidak dapat dibatalkan."}</p>
            <DemoForm fields={[]} submit="Ya, hapus" danger />
          </>
        )}
      </Modal>
    </div>
  );
}