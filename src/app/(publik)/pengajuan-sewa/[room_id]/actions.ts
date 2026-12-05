"use server";

import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { applicationSchema } from "@/lib/application-schema";
import { adminClient } from "@/lib/supabase/admin";

export type FormState = {
  success?: boolean;
  message?: string;
  errors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
};

const messages: Record<string, string> = {
  terlalu_sering: "Terlalu banyak pengiriman. Coba lagi nanti atau hubungi pemilik lewat WhatsApp.",
  sudah_diajukan: "Nomor ini sudah mengajukan kamar tersebut dan masih menunggu diproses.",
  kamar_tidak_tersedia: "Maaf, kamar ini sudah tidak dapat diajukan.",
};

export async function sendApplication(_previous: FormState, formData: FormData): Promise<FormState> {
  const field = (name: string) => String(formData.get(name) ?? "");
  const values = Object.fromEntries(["name", "phone", "email", "start", "months", "note"].map((k) => [k, field(k)]));

  // Honeypot: kolom tersembunyi yang hanya diisi bot
  if (field("website")) return { success: true };

  const parsed = applicationSchema.safeParse({ ...values, roomId: field("roomId") });
  if (!parsed.success) {
    return { values, errors: z.flattenError(parsed.error).fieldErrors, message: "Periksa kembali isian Anda." };
  }
  const d = parsed.data;

  try {
    // Di Vercel, x-forwarded-for diisi oleh platform
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "tidak-diketahui";
    const ipHash = createHmac("sha256", process.env.SUPABASE_SECRET_KEY ?? "").update(ip).digest("hex");

    const { data, error } = await adminClient().rpc("submit_application", {
      p_room_id: d.roomId,
      p_full_name: d.name,
      p_phone: d.phone,
      p_email: d.email || null,
      p_start_date: d.start,
      p_duration: d.months,
      p_message: d.note || null,
      p_ip_hash: ipHash,
    });
    if (error) throw error;
    if (data !== "ok") return { values, message: messages[data as string] ?? "Pengajuan tidak dapat diproses." };
    return { success: true };
  } catch (error) {
    // Rincian hanya dicatat di server, tidak ditampilkan ke pengunjung
    console.error("Gagal menyimpan pengajuan:", error);
    return { values, message: "Pengajuan gagal dikirim. Silakan coba lagi nanti." };
  }
}
