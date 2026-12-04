import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Modal from "@/components/admin/Modal";
import DemoForm from "@/components/admin/DemoForm";
import ProofUpload from "@/components/admin/ProofUpload";
import VerifyPanel from "@/components/admin/VerifyPanel";
import StatusBadge from "@/components/ui/StatusBadge";
import { payments, rentals } from "@/lib/data";
import { rupiah, tanggal } from "@/lib/format";

const fields = [
  { label: "Penyewaan", options: rentals.filter((r) => r.status === "active").map((r) => `${r.tenant} - ${r.room}`) },
  { label: "Awal periode", type: "date", required: true },
  { label: "Akhir periode", type: "date", required: true },
  { label: "Tanggal transaksi", type: "date", required: true },
  { label: "Nominal (Rp)", type: "number", required: true },
  { label: "Metode", options: ["Transfer Bank", "E-Wallet", "Tunai"] },
  { label: "Catatan admin", type: "textarea" },
];

export default function PaymentsPage() {
  return (
    <>
      <PageHeader title="Pembayaran" action={
        <Modal label="+ Catat Pembayaran" title="Catat Pembayaran">
          <DemoForm fields={fields}><ProofUpload /></DemoForm>
        </Modal>} />
      <DataTable headers={["Kode", "Penghuni", "Kamar", "Periode", "Tanggal", "Nominal", "Metode", "Status", "Aksi"]}
        rows={payments.map((p) => ({
          key: p.id, search: `${p.code} ${p.tenant} ${p.period} ${p.status}`,
          cells: [p.code, p.tenant, p.room, p.period, tanggal(p.date), rupiah(p.amount), p.method,
            <StatusBadge key="s" status={p.status} />,
            p.status === "pending_verification"
              ? <Modal key="a" label="Periksa" title={`${p.code} · ${rupiah(p.amount)}`}><VerifyPanel /></Modal>
              : "-"],
        }))} />
    </>
  );
}
