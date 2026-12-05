"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "./result";

export async function login(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = z
    .object({ email: z.email(), password: z.string().min(1).max(200) })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { message: "Isi email dan kata sandi dengan benar." };

  const db = await createClient();
  const { data, error } = await db.auth.signInWithPassword(parsed.data);
  if (error) {
    // Pesan sengaja umum agar email terdaftar tidak bisa ditebak
    return { message: error.status === 429 ? "Terlalu banyak percobaan. Tunggu beberapa menit." : "Email atau kata sandi salah." };
  }

  const profile = await db.from("profiles").select("id").eq("id", data.user.id).maybeSingle();
  if (!profile.data) {
    await db.auth.signOut();
    return { message: "Akun ini tidak memiliki akses admin." };
  }
  redirect("/admin/dashboard");
}

export async function logout() {
  const db = await createClient();
  await db.auth.signOut();
  redirect("/admin/login");
}
