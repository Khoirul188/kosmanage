import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Modal from "@/components/admin/Modal";
import DemoForm, { type FieldDef } from "@/components/admin/DemoForm";
import RowActions from "@/components/admin/RowActions";
import { expenses } from "@/lib/data";
import { rupiah, tanggal } from "@/lib/format";

function expenseFields(e?: (typeof expenses)[number]): FieldDef[] {
  return [
    { label: "Kategori", options: ["Listrik", "Air", "Internet", "Kebersihan", "Perbaikan", "Lainnya"], value: e?.category },
    { label: "Deskripsi", type: "textarea", value: e?.description, required: true },
    { label: "Tanggal", type: "date", value: e?.date, required: true },
    { label: "Nominal (Rp)", type: "number", value: e && String(e.amount), required: true },
    { label: "Bukti pengeluaran (opsional)", type: "file" },
  ];
}

export default function ExpensesPage() {
  return (
    <>
      <PageHeader title="Pengeluaran" action={<Modal label="+ Catat" title="Catat Pengeluaran"><DemoForm fields={expenseFields()} /></Modal>} />
      <DataTable headers={["Tanggal", "Kategori", "Deskripsi", "Nominal", "Aksi"]}
        rows={expenses.map((e) => ({
          key: e.id, search: `${e.category} ${e.description}`,
          cells: [tanggal(e.date), e.category, e.description, rupiah(e.amount),
            <RowActions key="a" name={`pengeluaran ${e.category}`} fields={expenseFields(e)}
              warning="Data akan dihapus dari laporan pengeluaran." />],
        }))} />
    </>
  );
}