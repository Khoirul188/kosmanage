import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Modal from "@/components/admin/Modal";
import DemoForm from "@/components/admin/DemoForm";
import StatusBadge from "@/components/ui/StatusBadge";
import { tenants } from "@/lib/data";

const fields = [
  { label: "Nama lengkap", required: true },
  { label: "Nomor WhatsApp", type: "tel", required: true },
  { label: "Email (opsional)", type: "email" },
  { label: "Nomor identitas (opsional)" },
  { label: "Alamat asal (opsional)", type: "textarea" },
  { label: "Kontak darurat (opsional)" },
];

export default function TenantsPage() {
  return (
    <>
      <PageHeader title="Penghuni" action={<Modal label="+ Tambah" title="Tambah Penghuni"><DemoForm fields={fields} /></Modal>} />
      <DataTable headers={["Nama", "WhatsApp", "Email", "Kamar", "Status"]}
        rows={tenants.map((t) => ({
          key: t.id, search: `${t.name} ${t.room}`,
          cells: [t.name, t.phone, t.email, t.room, <StatusBadge key="s" status={t.active ? "active" : "completed"} />],
        }))} />
    </>
  );
}
