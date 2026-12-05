// Menampilkan bukti privat: hanya admin, lewat tautan sementara 60 detik
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { PROOFS, RECEIPTS } from "@/lib/admin/files";

const kinds = {
  pembayaran: { table: "payments", column: "proof_storage_path", bucket: PROOFS },
  pengeluaran: { table: "expenses", column: "receipt_storage_path", bucket: RECEIPTS },
} as const;

export async function GET(_request: Request, { params }: { params: Promise<{ jenis: string; id: string }> }) {
  const { db } = await requireAdmin();
  const { jenis, id } = await params;
  const kind = jenis === "pembayaran" || jenis === "pengeluaran" ? kinds[jenis] : null;
  if (!kind || !z.guid().safeParse(id).success) return new NextResponse("Tidak ditemukan", { status: 404 });

  const row = await db.from(kind.table).select(kind.column).eq("id", id).maybeSingle();
  const path = (row.data as Record<string, string | null> | null)?.[kind.column];
  if (!path) return new NextResponse("Bukti tidak ditemukan", { status: 404 });

  const signed = await db.storage.from(kind.bucket).createSignedUrl(path, 60);
  if (signed.error) return new NextResponse("Bukti tidak dapat dibuka", { status: 502 });
  const response = NextResponse.redirect(signed.data.signedUrl);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
