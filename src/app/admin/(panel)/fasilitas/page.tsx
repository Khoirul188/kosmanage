import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Modal from "@/components/admin/Modal";
import ActionForm, { type FieldDef } from "@/components/admin/ActionForm";
import ActionButton from "@/components/admin/ActionButton";
import FacilityIcon from "@/components/ui/FacilityIcon";
import { requireAdmin } from "@/lib/admin/auth";
import { unwrap } from "@/lib/admin/db";
import { deleteFacility, saveFacility } from "@/lib/admin/property-actions";

type Facility = { id: string; name: string; scope: string; description: string; icon: string };

function facilityFields(f?: Facility): FieldDef[] {
  return [
    { name: "name", label: "Nama fasilitas", value: f?.name, required: true },
    { name: "scope", label: "Cakupan", value: f?.scope, options: [{ value: "umum", label: "Umum" }, { value: "kamar", label: "Kamar" }] },
    { name: "description", label: "Deskripsi", type: "textarea", value: f?.description },
    { name: "icon", label: "Ikon", type: "icon", value: f?.icon },
  ];
}

export default async function AdminFacilitiesPage() {
  const { db } = await requireAdmin();
  const list = (unwrap(await db.from("facilities").select("*").order("name")) ?? []) as Facility[];
  return (
    <>
      <PageHeader title="Fasilitas" action={
        <Modal label="+ Tambah" title="Tambah Fasilitas"><ActionForm action={saveFacility.bind(null, null)} fields={facilityFields()} reset /></Modal>
      } />
      <DataTable headers={["Ikon", "Nama", "Cakupan", "Deskripsi", "Aksi"]}
        rows={list.map((f) => ({
          key: f.id, search: f.name,
          cells: [<FacilityIcon key="i" name={f.icon} />, f.name, f.scope === "umum" ? "Umum" : "Kamar", f.description,
            <div key="a" className="flex gap-2">
              <Modal label="Ubah" title={`Ubah ${f.name}`} triggerClass="btn-outline">
                <ActionForm action={saveFacility.bind(null, f.id)} fields={facilityFields(f)} submit="Simpan Perubahan" />
              </Modal>
              <ActionButton label="Hapus" className="btn-danger" confirm={`Hapus fasilitas ${f.name}? Fasilitas ini juga lepas dari semua kamar.`}
                action={deleteFacility.bind(null, f.id)} />
            </div>],
        }))} />
    </>
  );
}
