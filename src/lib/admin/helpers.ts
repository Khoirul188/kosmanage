import "server-only";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "./result";

type DbError = { code?: string; message: string };

export const text = (max = 200) => z.string().trim().max(max, `Maksimal ${max} karakter.`);
export const required = (label: string, max = 200) => text(max).min(1, `${label} wajib diisi.`);
export const optional = (max = 200) => text(max).transform((v) => v || null);
export const phone = z
  .string()
  .transform((v) => v.replace(/[\s.+-]/g, "").replace(/^0/, "62"))
  .pipe(z.string().regex(/^62\d{8,13}$/, "Nomor WhatsApp tidak valid. Contoh: 081234567890."));
export const email = z.union([z.literal(""), z.email("Format email tidak valid.")]).transform((v) => v || null);
export const date = z.iso.date("Tanggal wajib diisi.");
export const int = (label: string, min: number, max: number) =>
  z.coerce.number().int(`${label} harus bilangan bulat.`).min(min, `${label} minimal ${min}.`).max(max, `${label} maksimal ${max}.`);
export const money = z.coerce.number().positive("Harga harus lebih dari 0.").max(1_000_000_000, "Harga terlalu besar.");
export const id = z.guid("Data tidak valid.");

// Ubah pesan error database menjadi bahasa yang mudah dipahami
function explain(error: DbError) {
  if (error.code === "P0001") return error.message; // pesan dari trigger kita sendiri
  if (error.code === "23505") return "Data dengan nama, nomor, atau slug tersebut sudah ada.";
  if (error.code === "23503") return "Tidak bisa dihapus karena masih dipakai data lain (riwayat pengajuan atau penyewaan).";
  if (error.code === "23P01") return "Kamar tersebut sudah punya penyewaan aktif pada periode itu.";
  if (error.code === "23514") return "Isian tidak memenuhi aturan data. Periksa kembali.";
  console.error("Kesalahan database:", error);
  return "Gagal menyimpan. Silakan coba lagi.";
}

export function check(...results: { error: DbError | null }[]) {
  for (const r of results) if (r.error) throw r.error;
}

// Pembungkus semua aksi: tangani error dan segarkan tampilan
export async function run(work: () => Promise<string | void>): Promise<ActionState> {
  try {
    const message = await work();
    revalidatePath("/", "layout");
    return { ok: true, message: message || "Berhasil disimpan." };
  } catch (error) {
    if (error instanceof z.ZodError) return { ok: false, message: error.issues[0].message };
    // redirect() dari Next tidak boleh ditelan
    if (error && typeof error === "object" && "digest" in error) throw error;
    return { ok: false, message: explain(error as DbError) };
  }
}

export const fields = (formData: FormData) => Object.fromEntries(formData) as Record<string, string>;
