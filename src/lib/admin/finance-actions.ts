"use server";

// Aksi untuk Pembayaran dan Pengeluaran
import { z } from "zod";
import { todayJakarta } from "@/lib/application-schema";
import { requireAdmin } from "./auth";
import { getKos } from "./db";
import { PROOFS, RECEIPTS, removeFile, verifyUpload } from "./files";
import { check, date, fields, id, money, optional, required, run } from "./helpers";
import type { ActionState } from "./result";

const fail = (message: string) => ({ code: "P0001", message });
const pastDate = date.refine((d) => d <= todayJakarta(), "Tanggal tidak boleh di masa depan.");

const paymentInput = {
  transaction_date: pastDate,
  amount: money,
  payment_method: z.enum(["transfer_bank", "e_wallet", "tunai"]),
  admin_note: optional(500),
};

export async function createPayment(_p: ActionState, formData: FormData) {
  const { db } = await requireAdmin();
  return run(async () => {
    const d = z.object({ bill: z.string(), file_path: z.string().optional(), ...paymentInput }).parse(fields(formData));
    const [rental_id, period_start] = z.tuple([id, date]).parse(d.bill.split("|"));
    if (d.payment_method !== "tunai" && !d.file_path) throw fail("Gambar bukti transaksi wajib untuk transfer dan e-wallet.");
    if (d.file_path) await verifyUpload(PROOFS, d.file_path);

    // Peringatan pembayaran ganda: periode dan nominal yang sama sudah tercatat
    const same = await db.from("payments").select("payment_code").eq("rental_id", rental_id)
      .eq("period_start", period_start).eq("amount", d.amount).neq("status", "rejected").is("voided_at", null);
    check(same);
    if (same.data!.length && !formData.has("confirm"))
      throw fail(`Kemungkinan ganda: ${same.data![0].payment_code} sudah mencatat nominal yang sama pada periode ini. Jika memang cicilan lain, centang konfirmasi lalu simpan lagi.`);

    check(await db.from("payments").insert({
      rental_id,
      period_start,
      period_end: period_start, // dihitung ulang oleh database
      transaction_date: d.transaction_date,
      amount: d.amount,
      payment_method: d.payment_method,
      admin_note: d.admin_note,
      proof_storage_path: d.file_path || null,
    }));
    return "Pembayaran dicatat dan menunggu verifikasi.";
  });
}

// Memperbaiki pembayaran yang menunggu atau ditolak; statusnya kembali menunggu verifikasi
export async function updatePayment(paymentId: string, _p: ActionState, formData: FormData) {
  const { db } = await requireAdmin();
  return run(async () => {
    const { file_path, ...d } = z.object({ file_path: z.string().optional(), ...paymentInput }).parse(fields(formData));
    const old = await db.from("payments").select("status, proof_storage_path").eq("id", id.parse(paymentId)).single();
    check(old);
    if (old.data!.status === "verified") throw fail("Pembayaran terverifikasi tidak boleh diubah.");
    if (d.payment_method !== "tunai" && !file_path && !old.data!.proof_storage_path)
      throw fail("Gambar bukti transaksi wajib untuk transfer dan e-wallet.");
    if (file_path) await verifyUpload(PROOFS, file_path);
    check(await db.from("payments")
      .update({ ...d, status: "pending_verification", ...(file_path && { proof_storage_path: file_path }) })
      .eq("id", paymentId));
    if (file_path) await removeFile(PROOFS, old.data!.proof_storage_path);
  });
}

export async function verifyPayment(paymentId: string) {
  const { db } = await requireAdmin();
  return run(async () => {
    const result = await db.from("payments").update({ status: "verified" })
      .eq("id", id.parse(paymentId)).eq("status", "pending_verification").select("id");
    check(result);
    if (!result.data!.length) throw fail("Pembayaran sudah diproses. Muat ulang halaman.");
    return "Pembayaran diverifikasi.";
  });
}

export async function rejectPayment(paymentId: string, _p: ActionState, formData: FormData) {
  const { db } = await requireAdmin();
  return run(async () => {
    const admin_note = required("Alasan penolakan", 500).parse(formData.get("admin_note"));
    check(await db.from("payments").update({ status: "rejected", admin_note })
      .eq("id", id.parse(paymentId)).eq("status", "pending_verification"));
    return "Pembayaran ditolak.";
  });
}

export async function voidPayment(paymentId: string, _p: ActionState, formData: FormData) {
  const { db } = await requireAdmin();
  return run(async () => {
    const void_reason = required("Alasan pembatalan", 500).parse(formData.get("void_reason"));
    check(await db.from("payments").update({ voided_at: new Date().toISOString(), void_reason })
      .eq("id", id.parse(paymentId)).eq("status", "verified").is("voided_at", null));
    return "Pembayaran dibatalkan.";
  });
}

export async function deletePayment(paymentId: string) {
  const { db } = await requireAdmin();
  return run(async () => {
    const removed = await db.from("payments").delete().eq("id", id.parse(paymentId)).neq("status", "verified").select("proof_storage_path");
    check(removed);
    await removeFile(PROOFS, removed.data![0]?.proof_storage_path);
    return "Pembayaran dihapus.";
  });
}

// ---------- Pengeluaran ----------
export async function saveExpense(expenseId: string | null, _p: ActionState, formData: FormData) {
  const { db } = await requireAdmin();
  return run(async () => {
    const { file_path, ...d } = z.object({
      category_id: id,
      description: required("Deskripsi", 500),
      expense_date: pastDate,
      amount: money,
      file_path: z.string().optional(),
    }).parse(fields(formData));
    if (file_path) await verifyUpload(RECEIPTS, file_path);
    const row = { ...d, ...(file_path && { receipt_storage_path: file_path }) };
    if (expenseId) {
      const old = await db.from("expenses").select("receipt_storage_path").eq("id", id.parse(expenseId)).single();
      check(old, await db.from("expenses").update(row).eq("id", expenseId));
      if (file_path) await removeFile(RECEIPTS, old.data!.receipt_storage_path);
    } else {
      const kos = await getKos();
      if (!kos) throw fail("Isi Data Kos terlebih dahulu.");
      check(await db.from("expenses").insert({ ...row, kos_id: kos.id }));
    }
  });
}

export async function deleteExpense(expenseId: string) {
  const { db } = await requireAdmin();
  return run(async () => {
    const removed = await db.from("expenses").delete().eq("id", id.parse(expenseId)).select("receipt_storage_path");
    check(removed);
    await removeFile(RECEIPTS, removed.data![0]?.receipt_storage_path);
    return "Pengeluaran dihapus.";
  });
}

// Tambah (categoryId = null) atau ubah nama kategori
export async function saveCategory(categoryId: string | null, _p: ActionState, formData: FormData) {
  const { db } = await requireAdmin();
  return run(async () => {
    const name = required("Nama kategori", 50).parse(formData.get("name"));
    if (categoryId) id.parse(categoryId);
    // "Listrik" dan "listrik" dianggap sama
    const list = await db.from("expense_categories").select("id, name");
    check(list);
    if (list.data!.some((c) => c.id !== categoryId && c.name.toLowerCase() === name.toLowerCase()))
      throw fail("Kategori dengan nama tersebut sudah ada.");
    check(categoryId
      ? await db.from("expense_categories").update({ name }).eq("id", categoryId)
      : await db.from("expense_categories").insert({ name }));
  });
}

export async function deleteCategory(categoryId: string) {
  const { db } = await requireAdmin();
  return run(async () => {
    const used = await db.from("expenses").select("id", { count: "exact", head: true }).eq("category_id", id.parse(categoryId));
    check(used);
    if (used.count) throw fail(`Kategori dipakai ${used.count} pengeluaran. Pindahkan dulu pengeluarannya ke kategori lain.`);
    check(await db.from("expense_categories").delete().eq("id", categoryId));
    return "Kategori dihapus.";
  });
}
