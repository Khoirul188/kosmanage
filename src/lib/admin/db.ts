import "server-only";
import { supabaseUrl } from "@/lib/supabase/env";
import { requireAdmin } from "./auth";

export const BUCKET = "public-property-images";

export const imageUrl = (path?: string | null) =>
  path ? `${supabaseUrl}/storage/v1/object/public/${BUCKET}/${path}` : "";

export function unwrap<R extends { data: unknown; error: { message: string } | null }>(result: R): R["data"] {
  if (result.error) throw new Error(`Supabase: ${result.error.message}`);
  return result.data;
}

// Data kos yang dikelola (aplikasi ini untuk satu kos)
export async function getKos() {
  const { db } = await requireAdmin();
  return unwrap(await db.from("kos").select("*").order("created_at").limit(1).maybeSingle());
}
