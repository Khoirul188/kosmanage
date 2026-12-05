import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Modal from "@/components/admin/Modal";
import ActionForm, { type FieldDef } from "@/components/admin/ActionForm";
import ActionButton from "@/components/admin/ActionButton";
import StatusBadge from "@/components/ui/StatusBadge";
import { requireAdmin } from "@/lib/admin/auth";
import { unwrap } from "@/lib/admin/db";
import { saveTenant, setArchived } from "@/lib/admin/rental-actions";

type Tenant = {
  id: string; full_name: string; phone: string; email: string | null; identity_number: string | null;
  address: string | null; emergency_contact: string | null; is_archived: boolean;
  rentals: { status: string; rooms: { room_number: string } }[];
};

function tenantFields(t?: Tenant): FieldDef[] {
  return [
    { name: "full_name", label: "Nama lengkap", value: t?.full_name, required: true },
    { name: "phone", label: "Nomor WhatsApp", type: "tel", value: t?.phone, required: true },
    { name: "email", label: "Email (opsional)", type: "email", value: t?.email ?? "" },
    { name: "identity_number", label: "Nomor identitas (opsional)", value: t?.identity_number ?? "" },
    { name: "address", label: "Alamat asal (opsional)", type: "textarea", value: t?.address ?? "" },
    { name: "emergency_contact", label: "Kontak darurat (opsional)", value: t?.emergency_contact ?? "" },
  ];
}

export default async function TenantsPage() {
  const { db } = await requireAdmin();
  const list = (unwrap(
    await db.from("tenants").select("*, rentals(status, rooms(room_number))").order("full_name"),
  ) ?? []) as unknown as Tenant[];

  return (
    <>
      <PageHeader title="Penghuni" action={
        <Modal label="+ Tambah" title="Tambah Penghuni"><ActionForm action={saveTenant.bind(null, null)} fields={tenantFields()} reset /></Modal>
      } />
      <DataTable headers={["Nama", "WhatsApp", "Email", "Kamar", "Status", "Aksi"]}
        rows={list.map((t) => {
          const active = t.rentals.filter((r) => r.status === "active");
          const room = active.map((r) => r.rooms.room_number).join(", ") || "-";
          return {
            key: t.id, search: `${t.full_name} ${t.phone} ${room}`,
            cells: [t.full_name, t.phone, t.email ?? "-", room,
              t.is_archived ? "Diarsipkan" : active.length ? <StatusBadge key="s" status="active" /> : "Tidak menyewa",
              <div key="a" className="flex gap-2">
                <Modal label="Ubah" title={`Ubah ${t.full_name}`} triggerClass="btn-outline">
                  <ActionForm action={saveTenant.bind(null, t.id)} fields={tenantFields(t)} submit="Simpan Perubahan" />
                </Modal>
                {t.is_archived
                  ? <ActionButton label="Pulihkan" action={setArchived.bind(null, t.id, false)} />
                  : <ActionButton label="Arsipkan" className="btn-danger" confirm={`Arsipkan ${t.full_name}?`} action={setArchived.bind(null, t.id, true)} />}
              </div>],
          };
        })} />
    </>
  );
}
