"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "./auth";
import type { ActionState } from "./result";

const schema = z.object({
  current: z.string().min(1, "Isi kata sandi saat ini.").max(200),
  next: z.string().min(12, "Kata sandi baru minimal 12 karakter.").max(72, "Kata sandi baru maksimal 72 karakter."),
  confirm: z.string(),
});

export async function changePassword(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const { user } = await requireAdmin();
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const { current, next, confirm } = parsed.data;
  if (next !== confirm) return { ok: false, message: "Konfirmasi kata sandi tidak sama." };
  if (next === current) return { ok: false, message: "Kata sandi baru harus berbeda dari yang lama." };

  const db = await createClient();
  // Membuktikan bahwa yang mengganti benar pemilik akun, bukan hanya sesi yang tertinggal terbuka
  const check = await db.auth.signInWithPassword({ email: user.email ?? "", password: current });
  if (check.error) {
    return { ok: false, message: check.error.status === 429 ? "Terlalu banyak percobaan. Tunggu beberapa menit." : "Kata sandi saat ini salah." };
  }

  const update = await db.auth.updateUser({ password: next });
  if (update.error) {
    const weak = update.error.code === "weak_password" || update.error.code === "same_password";
    console.error("Gagal mengganti kata sandi:", update.error.code);
    return { ok: false, message: weak ? "Kata sandi terlalu lemah atau sama dengan yang lama. Gunakan yang lebih sulit ditebak." : "Gagal mengganti kata sandi. Silakan coba lagi." };
  }

  // Perangkat lain yang masih login dikeluarkan; perangkat ini tetap masuk
  await db.auth.signOut({ scope: "others" });
  return { ok: true, message: "Kata sandi berhasil diganti. Perangkat lain dikeluarkan." };
}
