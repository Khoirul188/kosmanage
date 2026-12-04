import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Modal from "@/components/admin/Modal";
import DemoForm from "@/components/admin/DemoForm";
import StatusBadge from "@/components/ui/StatusBadge";
import { applications } from "@/lib/data";
import { tanggal, waLink } from "@/lib/format";

export default function ApplicationsPage() {
  return (
    <>
      <PageHeader title="Pengajuan Sewa" />
      <DataTable headers={["Tanggal", "Nama", "Kamar", "Mulai", "Durasi", "Status", "Aksi"]}
        rows={applications.map((a) => ({
          key: a.id, search: `${a.name} ${a.room} ${a.status}`,
          cells: [tanggal(a.date), a.name, a.room, tanggal(a.start), `${a.months} bulan`,
            <StatusBadge key="s" status={a.status} />,
            <div key="a" className="flex gap-2">
              <a className="btn-outline" target="_blank" rel="noreferrer" href={waLink(a.phone, `Halo ${a.name}, terkait pengajuan kamar ${a.room}.`)}>WhatsApp</a>
              <Modal label="Tinjau" title={a.name}>
                <DemoForm fields={[
                  { label: "Keputusan", options: ["Setujui", "Tolak"] },
                  { label: "Catatan internal", type: "textarea" },
                ]} />
              </Modal>
            </div>],
        }))} />
    </>
  );
}
