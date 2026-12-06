import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Modal from "@/components/admin/Modal";
import ActionForm, { type FieldDef, type Option } from "@/components/admin/ActionForm";
import ActionButton from "@/components/admin/ActionButton";
import ProofImage from "@/components/admin/ProofImage";
import { requireAdmin } from "@/lib/admin/auth";
import { unwrap } from "@/lib/admin/db";
import { deleteCategory, deleteExpense, saveCategory, saveExpense } from "@/lib/admin/finance-actions";
import { todayJakarta } from "@/lib/application-schema";
import { rupiah, tanggal } from "@/lib/format";

type Expense = {
  id: string; category_id: string; description: string; amount: number; expense_date: string;
  receipt_storage_path: string | null; expense_categories: { name: string };
};

export default async function ExpensesPage() {
  const { db } = await requireAdmin();
  const [expenseQ, categoryQ] = await Promise.all([
    db.from("expenses").select("*, expense_categories(name)").order("expense_date", { ascending: false }),
    db.from("expense_categories").select("id, name").order("name"),
  ]);
  const expenses = (unwrap(expenseQ) ?? []) as unknown as Expense[];
  const categoryList = (unwrap(categoryQ) ?? []) as { id: string; name: string }[];
  const categories: Option[] = categoryList.map((c) => ({ value: c.id, label: c.name }));
  const today = todayJakarta();
  const monthTotal = expenses.filter((e) => e.expense_date.startsWith(today.slice(0, 7))).reduce((t, e) => t + Number(e.amount), 0);

  const expenseFields = (e?: Expense): FieldDef[] => [
    { name: "category_id", label: "Kategori", options: categories, value: e?.category_id },
    { name: "description", label: "Deskripsi", type: "textarea", value: e?.description, required: true },
    { name: "expense_date", label: "Tanggal", type: "date", value: e?.expense_date ?? today, required: true },
    { name: "amount", label: "Nominal (Rp)", type: "number", value: e && String(Number(e.amount)), required: true },
    { name: "file", type: "file", bucket: "private-expense-receipts", label: e ? "Ganti nota (opsional)" : "Gambar nota (opsional)" },
  ];

  return (
    <>
      <PageHeader title="Pengeluaran" action={
        <div className="flex flex-wrap gap-2">
          <Modal label="Kelola Kategori" title="Kelola Kategori" triggerClass="btn-outline">
            <ActionForm action={saveCategory.bind(null, null)} reset submit="Tambah Kategori"
              fields={[{ name: "name", label: "Kategori baru", required: true }]} />
            <ul className="max-h-80 space-y-3 overflow-y-auto border-t pt-3">
              {categoryList.map((c) => (
                <li key={c.id} className="space-y-2 rounded-lg border border-slate-200 p-3">
                  <ActionForm action={saveCategory.bind(null, c.id)} submit="Simpan Nama"
                    fields={[{ name: "name", label: `Ubah "${c.name}"`, value: c.name, required: true }]} />
                  <ActionButton label="Hapus" className="btn-danger" confirm={`Hapus kategori ${c.name}?`}
                    action={deleteCategory.bind(null, c.id)} />
                </li>
              ))}
            </ul>
          </Modal>
          <Modal label="+ Catat" title="Catat Pengeluaran">
            <ActionForm action={saveExpense.bind(null, null)} reset fields={expenseFields()} />
          </Modal>
        </div>} />
      <p className="text-sm text-slate-600">Total bulan ini: <strong>{rupiah(monthTotal)}</strong></p>
      <DataTable headers={["Tanggal", "Kategori", "Deskripsi", "Nominal", "Aksi"]}
        rows={expenses.map((e) => ({
          key: e.id, search: `${e.expense_categories.name} ${e.description}`,
          cells: [tanggal(e.expense_date), e.expense_categories.name, e.description, rupiah(Number(e.amount)),
            <div key="a" className="flex gap-2">
              {e.receipt_storage_path && (
                <Modal key="view" label="Nota" title="Nota Pengeluaran" triggerClass="btn-outline">
                  <ProofImage href={`/admin/bukti/pengeluaran/${e.id}`} exists />
                </Modal>
              )}
              <Modal key="edit" label="Ubah" title="Ubah Pengeluaran" triggerClass="btn-outline">
                <ActionForm action={saveExpense.bind(null, e.id)} submit="Simpan Perubahan" fields={expenseFields(e)} />
              </Modal>
              <ActionButton key="del" label="Hapus" className="btn-danger" confirm="Hapus pengeluaran ini?" action={deleteExpense.bind(null, e.id)} />
            </div>],
        }))} />
    </>
  );
}
