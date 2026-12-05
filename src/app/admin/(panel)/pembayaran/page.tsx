import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Modal from "@/components/admin/Modal";
import ActionForm, { type FieldDef } from "@/components/admin/ActionForm";
import ActionButton from "@/components/admin/ActionButton";
import ProofImage from "@/components/admin/ProofImage";
import StatusBadge from "@/components/ui/StatusBadge";
import { requireAdmin } from "@/lib/admin/auth";
import { unwrap } from "@/lib/admin/db";
import { createPayment, deletePayment, rejectPayment, updatePayment, verifyPayment, voidPayment } from "@/lib/admin/finance-actions";
import { todayJakarta } from "@/lib/application-schema";
import { rupiah, tanggal } from "@/lib/format";

const methods = [
  { value: "transfer_bank", label: "Transfer Bank" },
  { value: "e_wallet", label: "E-Wallet" },
  { value: "tunai", label: "Tunai" },
];
const methodName = (v: string) => methods.find((m) => m.value === v)?.label ?? v;

type Payment = {
  id: string; rental_id: string; payment_code: string; period_start: string; period_end: string; transaction_date: string;
  amount: number; payment_method: string; proof_storage_path: string | null; status: string;
  admin_note: string | null; voided_at: string | null; void_reason: string | null;
};

function paymentFields(today: string, p?: Payment): FieldDef[] {
  return [
    { name: "transaction_date", label: "Tanggal transaksi", type: "date", value: p?.transaction_date ?? today, required: true },
    { name: "amount", label: "Nominal (Rp), boleh cicilan", type: "number", value: p && String(Number(p.amount)), required: true },
    { name: "payment_method", label: "Metode", options: methods, value: p?.payment_method },
    { name: "file", type: "file", bucket: "private-payment-proofs",
      label: p ? "Ganti gambar bukti (opsional)" : "Gambar bukti (wajib untuk transfer dan e-wallet)" },
    { name: "admin_note", label: "Catatan admin", type: "textarea", value: p?.admin_note ?? "" },
  ];
}

export default async function PaymentsPage() {
  const { db } = await requireAdmin();
  const today = todayJakarta();
  const [paymentQ, rentalQ, billQ] = await Promise.all([
    db.from("payments").select("*").order("created_at", { ascending: false }),
    db.from("rentals").select("id, tenants(full_name), rooms(room_number)"),
    db.from("monthly_bills").select("*").order("due_date"),
  ]);
  const payments = (unwrap(paymentQ) ?? []) as Payment[];
  const rentals = new Map((unwrap(rentalQ) ?? []).map((r) => [r.id as string, {
    tenant: (r.tenants as unknown as { full_name: string }).full_name,
    room: (r.rooms as unknown as { room_number: string }).room_number,
  }]));
  const who = (rentalId: string) => rentals.get(rentalId) ?? { tenant: "-", room: "-" };

  // Tagihan yang belum lunas, dikurangi cicilan yang masih menunggu verifikasi
  const bills = (unwrap(billQ) ?? []).filter((b) => b.bill_status !== "paid").map((b) => {
    const waiting = payments
      .filter((p) => p.rental_id === b.rental_id && p.period_start === b.period_start && p.status === "pending_verification")
      .reduce((total, p) => total + Number(p.amount), 0);
    return { ...b, waiting, open: Number(b.remaining_amount) - waiting };
  });
  const options = bills.filter((b) => b.open > 0).map((b) => ({
    value: `${b.rental_id}|${b.period_start}`,
    label: `${who(b.rental_id!).tenant} (${who(b.rental_id!).room}) · ${tanggal(b.period_start!)} · sisa ${rupiah(b.open)}`,
  }));
  const dueSoon = new Date(Date.parse(today) + 30 * 86_400_000).toISOString().slice(0, 10);

  return (
    <>
      <PageHeader title="Pembayaran" action={
        <Modal label="+ Catat Pembayaran" title="Catat Pembayaran">
          {options.length ? (
            <ActionForm action={createPayment} reset fields={[
              { name: "bill", label: "Tagihan (penghuni, kamar, awal periode)", options },
              ...paymentFields(today),
              { name: "confirm", type: "checkbox", label: "Konfirmasi: ini bukan pembayaran ganda (centang hanya jika diminta)" },
            ]} />
          ) : <p className="text-sm">Tidak ada tagihan terbuka. Buat penyewaan terlebih dahulu.</p>}
        </Modal>} />

      <h2 className="text-lg font-bold">Riwayat Pembayaran</h2>
      <DataTable headers={["Kode", "Penghuni", "Kamar", "Periode", "Tanggal", "Nominal", "Metode", "Status", "Aksi"]}
        rows={payments.map((p) => {
          const { tenant, room } = who(p.rental_id);
          const proof = <ProofImage href={`/admin/bukti/pembayaran/${p.id}`} exists={!!p.proof_storage_path} />;
          const title = `${p.payment_code} · ${rupiah(Number(p.amount))}`;
          return {
            key: p.id, search: `${p.payment_code} ${tenant} ${room} ${p.voided_at ? "dibatalkan" : p.status}`,
            cells: [p.payment_code, tenant, room, `${tanggal(p.period_start)} - ${tanggal(p.period_end)}`, tanggal(p.transaction_date),
              rupiah(Number(p.amount)), methodName(p.payment_method),
              <StatusBadge key="s" status={p.voided_at ? "cancelled" : p.status} />,
              <div key="a" className="flex gap-2">
                {p.status === "pending_verification" && (
                  <Modal key="check" label="Periksa" title={title}>
                    {proof}
                    {p.admin_note && <p className="break-words text-sm">Catatan: {p.admin_note}</p>}
                    <ActionButton label="Verifikasi" className="btn-primary" confirm="Bukti sudah sesuai? Pembayaran terverifikasi tidak bisa diubah."
                      action={verifyPayment.bind(null, p.id)} />
                    <ActionForm action={rejectPayment.bind(null, p.id)} submit="Tolak" danger fields={[
                      { name: "admin_note", label: "Alasan penolakan", type: "textarea", required: true }]} />
                  </Modal>
                )}
                {p.status !== "verified" && (
                  <Modal key="edit" label="Ubah" title={`Ubah ${p.payment_code}`} triggerClass="btn-outline">
                    {p.status === "rejected" && <p className="break-words rounded-lg bg-red-50 p-3 text-sm text-red-700">Ditolak: {p.admin_note}</p>}
                    {proof}
                    <ActionForm action={updatePayment.bind(null, p.id)} submit="Simpan dan ajukan verifikasi" fields={paymentFields(today, p)} />
                  </Modal>
                )}
                {p.status !== "verified" && (
                  <ActionButton key="del" label="Hapus" className="btn-danger" confirm={`Hapus ${p.payment_code}?`} action={deletePayment.bind(null, p.id)} />
                )}
                {p.status === "verified" && (
                  <Modal key="view" label="Bukti" title={title} triggerClass="btn-outline">
                    {proof}
                    {p.voided_at && <p className="break-words text-sm text-red-700">Dibatalkan: {p.void_reason}</p>}
                  </Modal>
                )}
                {p.status === "verified" && !p.voided_at && (
                  <Modal key="void" label="Batalkan" title={`Batalkan ${p.payment_code}?`} triggerClass="btn-danger">
                    <p className="text-sm">Riwayat tetap tersimpan, tetapi nominalnya tidak lagi dihitung.</p>
                    <ActionForm action={voidPayment.bind(null, p.id)} submit="Ya, batalkan" danger fields={[
                      { name: "void_reason", label: "Alasan pembatalan", type: "textarea", required: true }]} />
                  </Modal>
                )}
              </div>],
          };
        })} />

      <h2 className="text-lg font-bold">Tagihan Belum Lunas (jatuh tempo s.d. 30 hari lagi)</h2>
      <DataTable headers={["Penghuni", "Kamar", "Periode", "Jatuh Tempo", "Tagihan", "Terbayar", "Menunggu", "Sisa"]}
        rows={bills.filter((b) => b.due_date! <= dueSoon).map((b) => {
          const { tenant, room } = who(b.rental_id!);
          return {
            key: `${b.rental_id}${b.period_start}`, search: `${tenant} ${room}`,
            cells: [tenant, room, `${tanggal(b.period_start!)} - ${tanggal(b.period_end!)}`,
              <span key="d" className={b.due_date! < today ? "font-semibold text-red-600" : ""}>{tanggal(b.due_date!)}</span>,
              rupiah(Number(b.bill_amount)), rupiah(Number(b.paid_amount)), rupiah(b.waiting), rupiah(Number(b.remaining_amount))],
          };
        })} />
    </>
  );
}
