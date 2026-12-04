import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Modal from "@/components/admin/Modal";
import DemoForm from "@/components/admin/DemoForm";
import { facilities } from "@/lib/data";

const fields = [
  { label: "Nama fasilitas", required: true },
  { label: "Cakupan", options: ["Umum", "Kamar"] },
  { label: "Deskripsi", type: "textarea" },
];

export default function AdminFacilitiesPage() {
  return (
    <>
      <PageHeader title="Fasilitas" action={<Modal label="+ Tambah" title="Tambah Fasilitas"><DemoForm fields={fields} /></Modal>} />
      <DataTable headers={["Nama", "Cakupan", "Deskripsi"]}
        rows={facilities.map((f) => ({ key: f.name, search: f.name, cells: [f.name, f.scope, f.description] }))} />
    </>
  );
}
