import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Modal from "@/components/admin/Modal";
import DemoForm, { type FieldDef } from "@/components/admin/DemoForm";
import StatusBadge from "@/components/ui/StatusBadge";
import { tenants } from "@/lib/data";

function tenantFields(t?: (typeof tenants)[number]): FieldDef[] {
  return [
    { label: "Nama lengkap", value: t?.name, required: true },
    { label: "Nomor WhatsApp", type: "tel", value: t?.phone, required: true },
    { label: "Email (opsional)", type: "email", value: t && t.email !== "-" ? t.email : undefined },
    { label: "Nomor identitas (opsional)" },
    { label: "Alamat asal (opsional)", type: "textarea" },
    { label: "Kontak darurat (opsional)" },
  ];
}

export default function TenantsPage() {
  return (
    <>
      <PageHeader title="Penghuni" action={<Modal label="+ Tambah" title="Tambah Penghuni"><DemoForm fields={tenantFields()} /></Modal>} />
      <DataTable headers={["Nama", "WhatsApp", "Email", "Kamar", "Status", "Aksi"]}
        rows={tenants.map((t) => ({
          key: t.id, search: `${t.name} ${t.room}`,
          cells: [t.name, t.phone, t.email, t.room, <StatusBadge key="s" status={t.active ? "active" : "completed"} />,
            <div key="a" className="flex gap-2">
              <Modal label="Ubah" title={`Ubah ${t.name}`} triggerClass="btn-outline">
                <DemoForm fields={tenantFields(t)} submit="Simpan Perubahan" />
              </Modal>
              <Modal label="Arsipkan" title={`Arsipkan ${t.name}?`} triggerClass="btn-danger">
                {t.active ? (
                  <p className="text-sm text-red-700">Penghuni masih aktif. Selesaikan penyewaannya terlebih dahulu.</p>
                ) : (
                  <DemoForm fields={[]} submit="Ya, arsipkan" danger />
                )}
              </Modal>
            </div>],
        }))} />
    </>
  );
}