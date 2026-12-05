import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Wajib dipanggil di setiap halaman data dan setiap server action admin.
// Mengembalikan klien Supabase milik admin yang login (RLS tetap berlaku).
export const requireAdmin = cache(async () => {
  const db = await createClient();
  const { data } = await db.auth.getUser();
  if (!data.user) redirect("/admin/login");

  const profile = await db.from("profiles").select("full_name").eq("id", data.user.id).maybeSingle();
  if (!profile.data) redirect("/admin/login?bukan-admin=1");

  return { db, user: data.user, name: profile.data.full_name as string };
});
