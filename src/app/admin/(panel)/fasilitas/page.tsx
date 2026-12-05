import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Modal from "@/components/admin/Modal";
import DemoForm, { type FieldDef } from "@/components/admin/DemoForm";
import RowActions from "@/components/admin/RowActions";
import { facilities } from "@/lib/data";

function facilityFields(f?: (typeof facilities)[number]): FieldDef[] {
  return [
    { label: "Nama fasilitas", value: f?.name, required: true },
    { label: "Cakupan", options: ["Umum", "Kamar"], value: f?.scope },
    { label: "Deskripsi", type: "textarea", value: f?.description },
  ];
}

export default function AdminFacilitiesPage() {
  return (
    <>
      <PageHeader title="Fasilitas" action={<Modal label="+ Tambah" title="Tambah Fasilitas"><DemoForm fields={facilityFields()} /></Modal>} />
      <DataTable headers={["Nama", "Cakupan", "Deskripsi", "Aksi"]}
        rows={facilities.map((f) => ({
          key: f.name, search: f.name,
          cells: [f.name, f.scope, f.description, <RowActions key="a" name={f.name} fields={facilityFields(f)} />],
        }))} />
    </>
  );
}