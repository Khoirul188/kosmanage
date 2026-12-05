import "server-only";
import { requireAdmin } from "./auth";

export const PROOFS = "private-payment-proofs";
export const RECEIPTS = "private-expense-receipts";

// Memeriksa isi file di server: byte awalnya harus benar-benar JPG, PNG, atau WebP
export async function verifyUpload(bucket: string, path: string) {
  const { db } = await requireAdmin();
  if (!/^(proof|receipt)\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(path)) throw { code: "P0001", message: "Alamat file tidak valid." };
  const { data, error } = await db.storage.from(bucket).download(path);
  if (error || !data) throw { code: "P0001", message: "File tidak ditemukan. Unggah ulang." };
  const head = Buffer.from(await data.slice(0, 12).arrayBuffer());
  const isImage =
    head.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ||
    head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) ||
    (head.toString("ascii", 0, 4) === "RIFF" && head.toString("ascii", 8, 12) === "WEBP");
  if (!isImage || data.size > 5 * 1024 * 1024) {
    await db.storage.from(bucket).remove([path]);
    throw { code: "P0001", message: "File bukan gambar JPG, PNG, atau WebP yang sah (maksimal 5 MB)." };
  }
}

export async function removeFile(bucket: string, path?: string | null) {
  if (!path) return;
  const { db } = await requireAdmin();
  await db.storage.from(bucket).remove([path]);
}
