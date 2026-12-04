import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Modal from "@/components/admin/Modal";
import DemoForm from "@/components/admin/DemoForm";
import { expenses } from "@/lib/data";
import { rupiah, tanggal } from "@/lib/format";

const fields = [
  { label: "Kategori", options: ["Listrik", "Air", "Internet", "Kebersihan", "Perbaikan", "Lainnya"] },
  { label: "Deskripsi", type: "textarea", required: true },
  { label: "Tanggal", type: "date", required: true },
  { label: "Nominal (Rp)", type: "number", required: true },
  { label: "Bukti pengeluaran (opsional)", type: "file" },
];

export default function ExpensesPage() {
  return (
    <>
      <PageHeader title="Pengeluaran" action={<Modal label="+ Catat" title="Catat Pengeluaran"><DemoForm fields={fields} /></Modal>} />
      <DataTable headers={["Tanggal", "Kategori", "Deskripsi", "Nominal"]}
        rows={expenses.map((e) => ({
          key: e.id, search: `${e.category} ${e.description}`,
          cells: [tanggal(e.date), e.category, e.description, rupiah(e.amount)],
        }))} />
    </>
  );
}
