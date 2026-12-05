import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Modal from "@/components/admin/Modal";
import ActionForm, { type FieldDef, type Option } from "@/components/admin/ActionForm";
import ActionButton from "@/components/admin/ActionButton";
import ProofImage from "@/components/admin/ProofImage";
import { requireAdmin } from "@/lib/admin/auth";
import { unwrap } from "@/lib/admin/db";
import { addCategory, deleteExpense, saveExpense } from "@/lib/admin/finance-actions";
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
  const categories: Option[] = (unwrap(categoryQ) ?? []).map((c) => ({ value: c.id as string, label: c.name as string }));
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
          <Modal label="+ Kategori" title="Tambah Kategori" triggerClass="btn-outline">
            <ActionForm action={addCategory} reset fields={[{ name: "name", label: "Nama kategori", required: true }]} />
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
